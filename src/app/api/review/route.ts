import { z } from "zod";
import { getCourse } from "@/lib/course";
import { updateUser } from "@/lib/db";
import { XP } from "@/lib/game";
import { bad, withUser } from "@/lib/http";
import { dueCards } from "@/lib/progress";
import { Rewards } from "@/lib/rewards";
import { grade, preview, toCard } from "@/lib/srs";

function cardIndex() {
  const c = getCourse();
  const idx: Record<string, { front: string; back: string; concept: string; clip?: [number, number]; lessonId: string; region: string }> = {};
  for (const r of c.regions) for (const k of c.lessons[r.lessonId].cards) idx[k.id] = { ...k, lessonId: r.lessonId, region: r.name };
  return idx;
}

/** Due cards (or, with ?practice=1, the weakest cards even if not due). */
export const GET = withUser(async (u, req) => {
  const idx = cardIndex();
  const practice = new URL(req.url).searchParams.get("practice") === "1";
  let list = dueCards(u);
  if (practice && list.length === 0) list = Object.values(u.cards).sort((a, b) => toCard(a).stability - toCard(b).stability).slice(0, 6);
  const cards = list.filter((s) => idx[s.cardId]).slice(0, 20).map((s) => ({ id: s.cardId, ...idx[s.cardId], intervals: preview(s), reps: toCard(s).reps }));
  return Response.json({ cards, deck: Object.keys(u.cards).length });
});

const B = z.object({ cardId: z.string(), rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]) });
export const POST = withUser(async (u, req) => {
  const p = B.safeParse(await req.json().catch(() => null));
  if (!p.success) return bad("bad body");
  if (!u.cards[p.data.cardId]) return bad("card not in your deck", 404);
  const out = await updateUser(u.id, (x) => {
    const g = grade(x.cards[p.data.cardId], p.data.rating);
    x.cards[p.data.cardId] = g.stored;
    x.reviewLog.push({ cardId: p.data.cardId, rating: p.data.rating, at: new Date().toISOString() });
    const r = new Rewards(x);
    r.give(p.data.rating >= 3 && g.wasDue ? XP.reviewOverdue : XP.reviewCard, "review");
    r.checkTotals();
    return { nextDue: g.nextDue, rewards: r.done() };
  });
  return Response.json(out);
});
