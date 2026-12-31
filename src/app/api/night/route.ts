import { z } from "zod";
import { agentLesson, agentSnapshot, blankAgents } from "@/lib/agents";
import { updateUser } from "@/lib/db";
import { overBudget } from "@/lib/budget";
import { today, touchStreak } from "@/lib/game";
import { bad, withUser } from "@/lib/http";
import { judge, JudgeError } from "@/lib/judge";
import { REVISION_CAP } from "@/lib/light";
import { grade, retrievability, toCard } from "@/lib/srs";
import { AGENT_CARDS } from "../../../../content/agents/cards";
import type { UserRecord } from "@/lib/types";

/* The Night Shift: revision for the Agent AI world. "Three Knocks" feeds FSRS; the "Sand Run" is a
 * two-minute sprint with a personal record. Rules: design/agents-world.md section 9. */
const SRC = new Map(AGENT_CARDS.map((c) => [c.id, c]));
const mine = (u: UserRecord) => Object.values(u.cards).filter((s) => SRC.has(s.cardId));
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function pub(id: string, due: boolean) {
  const c = SRC.get(id)!; const order = shuffle([0, 1, 2, 3]); const loc = agentLesson(c.lesson)!.loc;
  return { id, lesson: c.lesson, front: c.front, back: c.back, options: order.map((i) => c.options[i]), answer: order.indexOf(c.answer), due, place: loc.name, tint: loc.tint };
}

export const GET = withUser(async (u, req) => {
  const mode = new URL(req.url).searchParams.get("mode") ?? "hub"; const now = new Date();
  const all = mine(u); const due = all.filter((s) => toCard(s).due <= now);
  const snap = agentSnapshot(u);
  if (mode === "hub") return Response.json({ due: due.length, deck: all.length, sprint: snap.sprint, total: snap.total, max: snap.max });
  if (mode === "sprint") {
    const ids = new Set(due.map((s) => s.cardId));
    const rest = shuffle(all.filter((s) => !ids.has(s.cardId))); const deck = [...shuffle(due), ...rest];
    // enough for two fast minutes: go round again, reshuffled, if the deck is small
    const out: ReturnType<typeof pub>[] = []; for (let r = 0; deck.length && out.length < 90; r++) for (const s of r ? shuffle(deck) : deck) out.push(pub(s.cardId, ids.has(s.cardId)));
    return Response.json({ cards: out, best: snap.sprint });
  }
  // knocks: due cards first; if fewer than 4 are due, add the ones fading fastest as practice
  const extra = all.filter((s) => !due.includes(s)).sort((a, b) => retrievability(a, now) - retrievability(b, now)).slice(0, Math.max(0, 4 - due.length));
  return Response.json({ cards: [...shuffle(due).slice(0, 8).map((s) => pub(s.cardId, true)), ...extra.map((s) => pub(s.cardId, false))] });
});

const B = z.discriminatedUnion("type", [
  z.object({ type: z.literal("say"), cardId: z.string(), answer: z.string().max(1200) }),
  z.object({ type: z.literal("knocks"), results: z.array(z.object({ cardId: z.string(), tap: z.boolean(), q: z.number().int().min(0).max(3), fib: z.boolean().optional() })).max(16) }),
  z.object({ type: z.literal("sprint"), answers: z.array(z.object({ cardId: z.string(), ok: z.boolean(), ms: z.number().min(0) })).max(200) }),
]);

export const POST = withUser(async (u, req) => {
  const p = B.safeParse(await req.json().catch(() => null)); if (!p.success) return bad("bad body");
  const b = p.data;
  if (b.type === "say") {
    const c = SRC.get(b.cardId); if (!c || !u.cards[c.id]) return bad("no such card", 404);
    const broke = overBudget(u.id); if (broke) return bad(broke, 429);
    try { const v = await judge(u.id, c.front, [c.back], c.back, b.answer); return Response.json({ score: v.score, praise: v.praise, back: c.back }); }
    catch (e) { if (e instanceof JudgeError) return bad("Mumble didn't catch that. Try again.", 503); throw e; }
  }
  const out = await updateUser(u.id, (x) => {
    const ag = (x.agents ??= blankAgents()); const now = new Date(); const day = today(now);
    if (b.type === "knocks") {
      let light = 0; const graded: { cardId: string; rating: number; next: string }[] = [];
      for (const r of b.results) {
        const s = x.cards[r.cardId]; const c = SRC.get(r.cardId); if (!s || !c) continue;
        const misses = (r.tap ? 0 : 1) + (r.q >= 2 ? 0 : 1);
        const rating = misses === 0 ? (r.q === 3 ? 4 : 3) : misses === 1 && r.fib ? 2 : 1;
        const isDue = toCard(s).due <= now;
        // Practice on a card that isn't due only counts against it if it was missed.
        if (isDue || rating === 1) { const g = grade(s, rating, now); x.cards[r.cardId] = g.stored; x.reviewLog.push({ cardId: r.cardId, rating, at: now.toISOString() }); }
        graded.push({ cardId: r.cardId, rating, next: toCard(x.cards[r.cardId]).due.toISOString() });
        if (rating >= 3 && ag.revised?.[r.cardId] !== day) {
          const rev = (ag.revision ??= {}); const add = Math.min(2, REVISION_CAP - (rev[c.lesson] ?? 0));
          if (add > 0) { rev[c.lesson] = (rev[c.lesson] ?? 0) + add; light += add; }
          (ag.revised ??= {})[r.cardId] = day;
        }
      }
      if (b.results.length >= 3) touchStreak(x);
      return { light, graded };
    }
    // sprint: score the run here from the answers, 10 x combo multiplier, +5 when quick
    let score = 0, combo = 0, best = 0, right = 0, ms = 0;
    for (const a of b.answers) {
      ms += a.ms; if (ms > 125_000 || !SRC.has(a.cardId)) break;
      if (a.ok) { combo++; right++; const m = combo >= 10 ? 4 : combo >= 6 ? 3 : combo >= 3 ? 2 : 1; score += 10 * m + (a.ms < 3000 ? 5 : 0); best = Math.max(best, combo); }
      else {
        combo = 0; const s = x.cards[a.cardId];
        if (s && toCard(s).due > now) x.cards[a.cardId] = { ...s, fsrs: { ...s.fsrs, due: now.toISOString() } }; // comes back in the next Three Knocks
      }
    }
    const old = ag.sprint ?? { best: 0, bestCombo: 0, most: 0, plays: 0, light: 0 };
    const record = score > old.best && score > 0; const first = old.plays === 0;
    const used = old.day === day ? old.dayLight ?? 0 : 0; const base = Math.min(Math.floor(score / 200), 10 - used); const light = base + (record && !first ? 10 : 0);
    ag.sprint = { best: Math.max(old.best, score), bestCombo: Math.max(old.bestCombo, best), most: Math.max(old.most, right), plays: old.plays + 1, light: old.light + light, day, dayLight: used + base };
    if (right >= 5) touchStreak(x);
    return { score, right, combo: best, record, first, previous: old.best, light, near: !record && score >= old.best * 0.9, best: ag.sprint };
  });
  return Response.json(out);
});
