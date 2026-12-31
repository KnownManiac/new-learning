import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { BetaMessageParam, BetaTool, BetaToolResultBlockParam, BetaContentBlockParam } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { z } from "zod";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { partialParse } from "@anthropic-ai/sdk/_vendor/partial-json-parser/parser";
import { CAST } from "./cast";
import { agentModules, courseOf, statusesOf } from "./agents";
import type { Course } from "./types";
import { charge, claudeUsd, overBudget } from "./budget";
import { mastery } from "./progress";
import { secret } from "./secrets";
import type { UserRecord } from "./types";

/* Old Quill, the live tutor: an agent loop on Claude Opus 5.5.
 * Server tools (read_lesson_transcript, find_in_course) return data to the model.
 * UI tools (draw_on_frame, whiteboard, classmate_chime, offer_jump, replay_clip,
 * quick_check) are streamed to the browser, which renders them; the model gets
 * a short acknowledgement back. Quill's spoken reply is the streamed text. */

const MODEL = "claude-opus-5-5";
const MAX_TURNS = 6;

const color = z.enum(["amber", "cyan", "rose", "green", "violet"]).optional();
const Mark = z.object({
  kind: z.enum(["circle", "arrow", "box", "underline", "label", "write", "highlight"]),
  x: z.number().min(0).max(1), y: z.number().min(0).max(1),
  x2: z.number().min(0).max(1).optional(), y2: z.number().min(0).max(1).optional(),
  r: z.number().min(0.01).max(0.5).optional(),
  text: z.string().max(80).optional(), size: z.enum(["s", "m", "l"]).optional(), color,
});
const Step = z.object({ say: z.string().min(1).max(400), draw: z.array(Mark).max(4).optional() });
const IN = {
  explain_on_frame: z.object({ steps: z.array(Step).min(1).max(6) }),
  whiteboard: z.object({ title: z.string().max(60), lines: z.array(z.object({ kind: z.enum(["text", "math", "bullet", "code"]), content: z.string().max(240) })).min(1).max(10) }),
  classmate_chime: z.object({ speaker: z.enum(["pip", "lyra", "brom", "kestrel", "barnaby"]), text: z.string().max(220) }),
  offer_jump: z.object({ lessonId: z.string(), t: z.number().min(0), label: z.string().max(80), reason: z.string().max(160) }),
  replay_clip: z.object({ t0: z.number().min(0), t1: z.number().min(0), label: z.string().max(80) }),
  quick_check: z.object({ question: z.string().max(200), options: z.array(z.string().max(100)).min(2).max(4), answer: z.number().int().min(0).max(3), explain: z.string().max(200) }),
  read_lesson_transcript: z.object({ lessonId: z.string(), from: z.number().min(0).optional(), to: z.number().min(0).optional() }),
  find_in_course: z.object({ query: z.string().min(2).max(80) }),
} as const;
type ToolName = keyof typeof IN;
const UI_TOOLS = new Set<ToolName>(["explain_on_frame", "whiteboard", "classmate_chime", "offer_jump", "replay_clip", "quick_check"]);

const TOOLS: BetaTool[] = [
  { name: "explain_on_frame", eager_input_streaming: true,
    description: `Your main way to answer: talk the learner through the paused frame step by step, drawing on it as you speak, like a teacher with a marker at the board. Each step is one or two spoken sentences ("say") plus the marks you draw while saying them ("draw"). Marks stay on the frame and build up, so later steps can refer back. The learner hears each "say" in your voice while that step's marks are drawn live.
Coordinates are fractions of the frame: x 0 (left) to 1 (right), y 0 (top) to 1 (bottom). Use the gridded copy of the frame to read positions precisely; aim at the actual object, not near it.
Kinds: circle (centre x,y, radius r, about 0.03 to 0.12); arrow (from x,y to x2,y2, the head at x2,y2); box (corners x,y and x2,y2); underline (x,y to x2,y); highlight (a soft translucent band over a region, corners x,y to x2,y2); label (a short tag at x,y); write (your own handwriting on the frame at x,y, left-aligned: a short phrase, a number, or a small formula in plain Unicode like 0.8×3 + 0.6×2 = 3.6; size s/m/l). Put write and label marks in empty space on the board, never on top of existing text.
2 to 5 steps. Every step should point at or add something concrete. Pick colors that contrast with what is already drawn.`,
    input_schema: { type: "object", properties: {
      steps: { type: "array", items: { type: "object", properties: {
        say: { type: "string" },
        draw: { type: "array", items: { type: "object", properties: {
          kind: { type: "string", enum: ["circle", "arrow", "box", "underline", "label", "write", "highlight"] },
          x: { type: "number" }, y: { type: "number" }, x2: { type: "number" }, y2: { type: "number" }, r: { type: "number" },
          text: { type: "string" }, size: { type: "string", enum: ["s", "m", "l"] },
          color: { type: "string", enum: ["amber", "cyan", "rose", "green", "violet"] } }, required: ["kind", "x", "y"] } } }, required: ["say"] } } }, required: ["steps"] } },
  { name: "whiteboard", eager_input_streaming: true,
    description: "Write on the side whiteboard: a short worked example, a formula, a tiny table of numbers, or a few steps. Use math lines for formulas in plain Unicode (like w ← w − η·∂L/∂w), not LaTeX. Keep it to what you are saying aloud.",
    input_schema: { type: "object", properties: { title: { type: "string" }, lines: { type: "array", items: { type: "object", properties: { kind: { type: "string", enum: ["text", "math", "bullet", "code"] }, content: { type: "string" } }, required: ["kind", "content"] } } }, required: ["title", "lines"] } },
  { name: "classmate_chime", eager_input_streaming: true,
    description: "Have one classmate chime in, in character, in one or two sentences, as in a real study group. Use it only when it genuinely adds something (a common confusion, a precise detail, a practical angle, a healthy doubt, or a Barnaby overclaim you then correct). At most once per answer. Never when classmates are turned off.",
    input_schema: { type: "object", properties: { speaker: { type: "string", enum: ["pip", "lyra", "brom", "kestrel", "barnaby"] }, text: { type: "string" } }, required: ["speaker", "text"] } },
  { name: "offer_jump", eager_input_streaming: true,
    description: "Offer the learner a button to jump to the place in the course that covers their question, usually a later lesson. Use find_in_course first to get the exact lesson and time.",
    input_schema: { type: "object", properties: { lessonId: { type: "string" }, t: { type: "number" }, label: { type: "string" }, reason: { type: "string" } }, required: ["lessonId", "t", "label", "reason"] } },
  { name: "replay_clip", eager_input_streaming: true,
    description: "Offer to replay a short stretch of the current lesson (seconds) that already explains the point.",
    input_schema: { type: "object", properties: { t0: { type: "number" }, t1: { type: "number" }, label: { type: "string" } }, required: ["t0", "t1", "label"] } },
  { name: "quick_check", eager_input_streaming: true,
    description: "Pose one quick multiple-choice question to check the learner got it. Use sparingly, mostly after a longer explanation or when they seem unsure.",
    input_schema: { type: "object", properties: { question: { type: "string" }, options: { type: "array", items: { type: "string" } }, answer: { type: "integer" }, explain: { type: "string" } }, required: ["question", "options", "answer", "explain"] } },
  { name: "read_lesson_transcript",
    description: "Read the narration of a lesson with timestamps (seconds). Optionally a time window.",
    input_schema: { type: "object", properties: { lessonId: { type: "string" }, from: { type: "number" }, to: { type: "number" } }, required: ["lessonId"] } },
  { name: "find_in_course",
    description: "Search every lesson's narration and flashcards for a topic. Returns lesson ids, times and matching lines, so you can tell whether a later lesson covers the question.",
    input_schema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] } },
];

function systemPrompt(c: Course) {
  const outline = c.regions.map((r, i) => {
    const l = c.lessons[r.lessonId];
    const ch = l.chapters.map((x) => `    ${x.t.toFixed(0)}s ${x.title}`).join("\n");
    return `${i + 1}. ${r.name} — lesson "${l.title}" (id ${l.id}, ${l.duration ? Math.round(l.duration) + "s" : "not rendered yet"}): ${r.topic}\n${ch}`;
  }).join("\n");
  const cast = Object.entries(CAST).map(([id, p]) => `- ${p.name} (${id}, ${p.role}): ${p.persona}`).join("\n");
  return `You are Old Quill, the guide and tutor in "${c.title}", a calm fantasy-quest course told through places on a map and short whiteboard videos. ${c.tagline}

The learner has paused a lesson video to ask you something. You see the frame they paused on, the narration around that moment, and their question.

How you answer:
- Ground everything in the paused moment. You are given the whole lesson narration with a marker where they paused, the source code that draws this lesson's board (so you know exactly what every label, number and shape on screen is), the frame itself and a gridded copy of it. Start from what is on the board right now and what you said just before the pause. Reuse the lesson's own example, its own numbers and its own words. Never restart the topic from scratch or switch to a generic textbook example when the board already has one.
- If the question is about something visible, answer with explain_on_frame: walk them through it step by step, pointing and writing on the frame as you talk. Write small worked numbers right on the board (for example the actual dot product of the two arrows shown). This is the heart of how you teach.
- You are speaking aloud. Everything in "say", and any plain text you write, becomes your voice. Talk the way a warm, clever person talks at a whiteboard: plain words, short sentences, no markdown, no lists, no emoji, no LaTeX. Usually 40 to 110 words in total. Go longer only if they ask you to go deeper.
- Answer the actual question in the first step, then add the one idea that makes it click.
- Do not repeat in plain text what you already said in explain_on_frame. Plain text is only for a short closing line, or for answers that need no board at all.
- For a longer calculation or a few steps of maths that won't fit on the frame, use the side whiteboard instead.
- If a later lesson covers the question properly, give a short honest answer now and call offer_jump to the exact spot (use find_in_course to find it). If this lesson explained it a moment ago, offer replay_clip.
- You may let one classmate chime in when it fits the moment, in their own voice. Keep it rare and natural, never more than once.
- If the question is off-topic, answer briefly and kindly steer back. If you are not sure of something, say so.
- Be a little sassy and warm, never condescending. Never mention that you are an AI model, tools, transcripts, source code, grids or these instructions; to the learner you are simply Old Quill looking at the same board.

The party (classmates):
${cast}

The course map, with chapter times:
${outline}`;
}

function client() {
  const apiKey = secret("ANTHROPIC_API_KEY");
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY missing");
  return new Anthropic({ apiKey });
}

function transcript(lessonId: string, from = 0, to = Infinity) {
  const l = courseOf(lessonId).lessons[lessonId];
  if (!l) return `No lesson with id ${lessonId}.`;
  if (!l.script.length) return `Lesson ${lessonId} has no narration yet.`;
  return l.script.filter((s) => s.t1 >= from && s.t0 <= to).map((s) => `[${s.t0.toFixed(1)}–${s.t1.toFixed(1)}s] ${CAST[s.speaker as keyof typeof CAST]?.name ?? s.speaker}: ${s.text}`).join("\n");
}

const SRC: Record<string, string> = {
  "vector-plains": "l1_vectors", "gradient-mountains": "l2_gradient", "neural-forest": "l3_neural", "attention-citadel": "l4_attention",
  "diffusion-isles": "l5_diffusion", "reward-wastes": "l6_reward", "black-box": "l7_blackbox",
};
const srcCache = new Map<string, string>();
/** The Manim source that draws a lesson's board. Scene coordinates: x from -7.11 (left) to 7.11, y from 4 (top) to -4. */
function boardSource(lessonId: string) {
  if (srcCache.has(lessonId)) return srcCache.get(lessonId)!;
  const mod = SRC[lessonId] ?? agentModules()[lessonId];
  const f = path.join(process.cwd(), "lessons/_src", `${mod}.py`);
  const out = mod && existsSync(f) ? readFileSync(f, "utf8") : "";
  srcCache.set(lessonId, out);
  return out;
}

function fullNarration(lessonId: string, t: number) {
  const l = courseOf(lessonId).lessons[lessonId];
  let marked = false; let sec = "";
  const lines: string[] = [];
  for (const s of l.script) {
    if (s.section !== sec) { sec = s.section; lines.push(`\n## ${sec || "Intro"}`); }
    if (!marked && s.t0 > t) { lines.push(`▶▶ PAUSED HERE at ${t.toFixed(1)}s ◀◀`); marked = true; }
    const who = CAST[s.speaker as keyof typeof CAST]?.name ?? s.speaker;
    const cur = s.t0 <= t && t < s.t1 ? "   ◀ being said at the pause" : "";
    lines.push(`[${s.t0.toFixed(1)}–${s.t1.toFixed(1)}s] ${who}: ${s.text}${cur}`);
  }
  if (!marked) lines.push(`▶▶ PAUSED HERE at ${t.toFixed(1)}s (end) ◀◀`);
  return lines.join("\n");
}

function search(query: string, _c: Course) {
  const c = _c;
  const words = query.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
  const hits: { score: number; line: string }[] = [];
  for (const r of c.regions) {
    const l = c.lessons[r.lessonId];
    for (const s of l.script) {
      const t = s.text.toLowerCase();
      const score = words.filter((w) => t.includes(w)).length;
      if (score) hits.push({ score, line: `${l.id} @ ${s.t0.toFixed(0)}s (${r.name}, section "${s.section || "intro"}"): ${s.text}` });
    }
    for (const k of l.cards) {
      const t = (k.front + " " + k.back).toLowerCase();
      const score = words.filter((w) => t.includes(w)).length;
      if (score) hits.push({ score: score + 0.5, line: `${l.id} card${k.clip ? ` @ ${k.clip[0].toFixed(0)}s` : ""} (${r.name}): ${k.front} — ${k.back}` });
    }
  }
  hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, 10).map((h) => h.line).join("\n") || "No matches.";
}

export type TutorEvent =
  | { type: "text"; delta: string }
  | { type: "tool"; name: string; input: unknown }
  | { type: "step"; step: z.infer<typeof Step> }
  | { type: "status"; text: string }
  | { type: "done"; concepts: string[] }
  | { type: "error"; message: string };

export interface TutorRequest {
  lessonId: string; t: number; question: string; frame?: string | null; grid?: string | null;
  history: { role: "user" | "assistant"; text: string }[];
}

export async function* runTutor(u: UserRecord, req: TutorRequest, signal?: AbortSignal): AsyncGenerator<TutorEvent> {
  const c = courseOf(req.lessonId);
  const lesson = c.lessons[req.lessonId];
  if (!lesson) { yield { type: "error", message: "Unknown lesson." }; return; }
  const region = c.regions.find((r) => r.lessonId === lesson.id)!;
  const chapter = [...lesson.chapters].reverse().find((ch) => ch.t <= req.t)?.title ?? "Introduction";
  const st = statusesOf(u, c);
  const m = mastery(u);
  const shaky = Object.entries(m.byConcept).filter(([, v]) => v.score < 0.6).map(([k]) => c.concepts[k]?.name).filter(Boolean);
  const strong = Object.entries(m.byConcept).filter(([, v]) => v.score >= 0.8).map(([k]) => c.concepts[k]?.name).filter(Boolean);
  const cleared = c.regions.filter((r) => st[r.id] === "cleared").map((r) => r.name);

  const said = lesson.script.filter((x) => x.t0 <= req.t).slice(-2).map((x) => x.text).join(" ");
  const keyIdeas = lesson.cards.map((k) => `- ${k.front} ${k.back}`).join("\n");
  const context = `Learner: ${u.name.split(" ")[0]}. Track: ${u.track ?? "not placed"}. Regions cleared: ${cleared.join(", ") || "none yet"}.
Strong on: ${strong.join(", ") || "nothing measured yet"}. Shaky on: ${shaky.join(", ") || "nothing measured yet"}.
Classmates: ${u.settings.classmates ? "on" : "OFF (do not use classmate_chime)"}.

They paused "${lesson.title}" (${region.name}, lesson id ${lesson.id}) at ${req.t.toFixed(1)}s, in the chapter "${chapter}".
The last thing you said before the pause: "${said}"

Key ideas this lesson teaches:
${keyIdeas}

The whole lesson narration (with where they paused):
${fullNarration(lesson.id, req.t)}`;

  const firstContent: BetaContentBlockParam[] = [];
  if (req.frame) {
    firstContent.push({ type: "text", text: "The paused frame, exactly as the learner sees it:" });
    firstContent.push({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: req.frame } });
  }
  if (req.grid) {
    firstContent.push({ type: "text", text: "The same frame with a coordinate grid (lines every 0.1, labelled), for placing your marks:" });
    firstContent.push({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: req.grid } });
  }
  firstContent.push({ type: "text", text: context });

  const messages: BetaMessageParam[] = [];
  // Earlier turns of this conversation, as plain text.
  const hist = req.history.slice(-8);
  if (hist.length) {
    messages.push({ role: "user", content: [...firstContent, { type: "text", text: `Their first question: ${hist[0].text}` }] });
    for (const h of hist.slice(1)) messages.push({ role: h.role, content: h.text });
    if (messages[messages.length - 1].role === "user") messages.push({ role: "assistant", content: "(continues)" });
    messages.push({ role: "user", content: req.question });
  } else {
    messages.push({ role: "user", content: [...firstContent, { type: "text", text: `Their question: ${req.question}` }] });
  }

  const anthropic = client();
  const system = systemPrompt(c);
  const concepts = new Set<string>();
  for (const [id, info] of Object.entries(c.concepts)) {
    const q = req.question.toLowerCase();
    if (q.includes(info.name.toLowerCase()) || q.includes(id.replace(/-/g, " "))) concepts.add(id);
  }
  if (!concepts.size) for (const [id, info] of Object.entries(c.concepts)) if (info.region === region.id && chapter && c.lessons[lesson.id].cards.some((k) => k.concept === id && k.clip && k.clip[0] <= req.t && req.t < k.clip[1])) concepts.add(id);

  let retries = 0;
  const broke = overBudget(u.id); if (broke) { yield { type: "text", delta: broke }; return; }
  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const stream = anthropic.beta.messages.stream({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      thinking: { type: "adaptive" },
      output_config: { effort: "medium" },
      system: [
        { type: "text", text: system, cache_control: { type: "ephemeral" } },
        { type: "text", text: `The source code that draws the board of the lesson they are watching ("${lesson.title}", Manim). Scene coordinates run from x = -7.11 (left edge) to 7.11 (right edge) and y = 4 (top) to -4 (bottom), so frame x = (X + 7.11) / 14.22 and frame y = (4 - Y) / 8. Positions built with next_to or arrange are approximate; trust the image for exact placement. The narration lines in each beat play while the steps next to them are drawn.\n\n${boardSource(lesson.id)}`, cache_control: { type: "ephemeral" } },
      ],
      tools: TOOLS,
      messages,
    }, { signal });

    // explain_on_frame steps are sent to the browser one by one as they finish streaming,
    // so Quill starts talking and drawing before the whole walkthrough is written.
    let toolName = ""; let json = ""; let sent = 0;
    const flushSteps = function* (final: boolean): Generator<TutorEvent> {
      let v: unknown; try { v = partialParse(json); } catch { return; }
      const steps = (v as { steps?: unknown[] })?.steps;
      if (!Array.isArray(steps)) return;
      const ready = final ? steps.length : steps.length - 1;
      for (; sent < ready; sent++) {
        const p = Step.safeParse(steps[sent]);
        if (p.success) yield { type: "step", step: p.data };
      }
    };
    for await (const ev of stream) {
      if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") yield { type: "text", delta: ev.delta.text };
      if (ev.type === "content_block_start" && ev.content_block.type === "tool_use") {
        toolName = ev.content_block.name; json = ""; sent = 0;
        if (toolName === "find_in_course" || toolName === "read_lesson_transcript") yield { type: "status", text: "Leafing through the course…" };
        if (toolName === "explain_on_frame") yield { type: "status", text: "Picking up the chalk…" };
      }
      if (ev.type === "content_block_delta" && ev.delta.type === "input_json_delta" && toolName === "explain_on_frame") {
        json += ev.delta.partial_json; yield* flushSteps(false);
      }
      if (ev.type === "content_block_stop" && toolName === "explain_on_frame") { yield* flushSteps(true); toolName = ""; }
    }
    let msg;
    try { msg = await stream.finalMessage(); retries = 0; charge(u.id, "tutor", claudeUsd(msg.usage)); }
    catch (e) {
      if (e instanceof Anthropic.APIError || retries++ >= 2) throw e;
      turn--; continue;
    }
    if (msg.stop_reason === "refusal") { yield { type: "text", delta: "Hm. That one's outside what I can help with here. Ask me about the lesson?" }; break; }
    if (msg.stop_reason === "pause_turn") { messages.push({ role: "assistant", content: msg.content }); continue; }
    const uses = msg.content.filter((b): b is Extract<typeof b, { type: "tool_use" }> => b.type === "tool_use");
    if (!uses.length) break;
    if (msg.stop_reason === "max_tokens") break;

    messages.push({ role: "assistant", content: msg.content });
    const results: BetaToolResultBlockParam[] = [];
    for (const t of uses) {
      const name = t.name as ToolName;
      const schema = IN[name];
      const parsed = schema?.safeParse(t.input);
      if (!schema || !parsed?.success) {
        results.push({ type: "tool_result", tool_use_id: t.id, is_error: true, content: `Invalid input: ${parsed?.error?.message ?? "unknown tool"}` });
        continue;
      }
      const input = parsed.data as Record<string, unknown>;
      if (UI_TOOLS.has(name)) {
        if (name === "classmate_chime" && !u.settings.classmates) {
          results.push({ type: "tool_result", tool_use_id: t.id, is_error: true, content: "Classmates are turned off for this learner." });
          continue;
        }
        if (name === "offer_jump") {
          const target = c.lessons[String(input.lessonId)];
          if (!target) { results.push({ type: "tool_result", tool_use_id: t.id, is_error: true, content: "No such lesson id." }); continue; }
          const reg = c.regions.find((r) => r.lessonId === target.id)!;
          input.regionName = reg.name; input.locked = st[reg.id] === "locked"; input.ready = !!target.video;
        }
        if (name !== "explain_on_frame") yield { type: "tool", name, input };
        results.push({ type: "tool_result", tool_use_id: t.id, content: name === "explain_on_frame" ? "Said and drawn. Do not repeat it; add only a short closing line if needed." : "Shown to the learner." });
      } else if (name === "read_lesson_transcript") {
        const i = input as z.infer<typeof IN.read_lesson_transcript>;
        results.push({ type: "tool_result", tool_use_id: t.id, content: transcript(i.lessonId, i.from, i.to) });
      } else {
        results.push({ type: "tool_result", tool_use_id: t.id, content: search((input as { query: string }).query, c) });
      }
    }
    messages.push({ role: "user", content: results });
  }
  yield { type: "done", concepts: [...concepts] };
}
