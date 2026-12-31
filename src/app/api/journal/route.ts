import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { getCourse } from "@/lib/course";
import { charge, claudeUsd, overBudget } from "@/lib/budget";
import { updateUser } from "@/lib/db";
import { levelFor } from "@/lib/game";
import { withUser } from "@/lib/http";
import { mastery, regionStatuses } from "@/lib/progress";
import { secret } from "@/lib/secrets";

const Report = z.object({
  title: z.string(),
  summary: z.string(),
  mastered: z.array(z.object({ concept: z.string(), why: z.string() })),
  shaky: z.array(z.object({ concept: z.string(), why: z.string(), action: z.string() })),
  patterns: z.array(z.string()),
  nextSteps: z.array(z.object({ label: z.string(), href: z.string().optional() })),
  quillNote: z.string(),
});

export const GET = withUser(async (u) => Response.json({ entries: u.journal.slice(-10).reverse() }));

/** Writes a new Traveller's Journal entry: an AI growth report from everything the learner has done. */
export const POST = withUser(async (u) => {
  const c = getCourse();
  const st = regionStatuses(u);
  const m = mastery(u);
  const conceptLines = Object.entries(c.concepts).map(([id, info]) => {
    const s = m.byConcept[id];
    const qa = u.quizLog.filter((q) => q.concept === id);
    return `${info.name} (${id}, ${info.region}): ${s ? `mastery ${(s.score * 100).toFixed(0)}%` : "not seen"}; quiz ${qa.filter((q) => q.correct).length}/${qa.length}`;
  }).join("\n");
  const asked = u.tutorLog.slice(-25).map((q) => `- [${q.lessonId} @ ${q.t.toFixed(0)}s] ${q.question}`).join("\n") || "none";
  const missed = u.quizLog.filter((q) => !q.correct).slice(-20).map((q) => `- ${q.kind} ${q.qid} (${q.concept})`).join("\n") || "none";
  const lv = levelFor(u.xp);
  const data = `Learner: ${u.name}. Level ${lv.level} ${lv.title}, ${u.xp} XP, streak ${u.streak.count} days (best ${u.streak.best}).
Track: ${u.track ?? "not placed"}. Regions: ${c.regions.map((r) => `${r.name}=${st[r.id]}`).join(", ")}.
Cards in deck: ${Object.keys(u.cards).length}; reviews done: ${u.reviewLog.length}; last 7 days of reviews: ${u.reviewLog.filter((r) => Date.now() - Date.parse(r.at) < 7 * 864e5).length}.
Concepts:
${conceptLines}
Questions they asked the tutor:
${asked}
Recent wrong answers:
${missed}
Previous journal summary: ${u.journal.at(-1)?.report.summary ?? "none (first entry)"}`;

  const apiKey = secret("ANTHROPIC_API_KEY");
  if (!apiKey) return Response.json({ error: "not configured" }, { status: 503 });
  const broke = overBudget(u.id); if (broke) return Response.json({ error: broke }, { status: 429 });
  const client = new Anthropic({ apiKey });
  const res = await client.beta.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 8000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: betaZodOutputFormat(Report) },
    system: `You are Old Quill, the guide in a fantasy-quest course on how AI works, writing an entry in the learner's Traveller's Journal: a short, honest, encouraging growth report. Base every claim on the data given; when there is little data, say so and keep it short. Name concepts in plain words. "shaky" lists at most 3 concepts with a concrete action each (rewatch a chapter, review cards, ask about X). nextSteps has 2 to 4 items; href may be "/learn/<lessonId>", "/review", "/map" or "/boss/<regionId>". quillNote is two warm, slightly sassy sentences in Quill's voice. No markdown.`,
    messages: [{ role: "user", content: data }],
  });
  charge(u.id, "journal", claudeUsd(res.usage));
  if (res.stop_reason === "refusal" || !res.parsed_output) return Response.json({ error: "Quill couldn't write today. Try again later." }, { status: 502 });
  const report = res.parsed_output;
  await updateUser(u.id, (x) => { x.journal.push({ at: new Date().toISOString(), report }); });
  return Response.json({ report });
});
