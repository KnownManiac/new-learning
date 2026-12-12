import { z } from "zod";
import { getCourse } from "@/lib/course";
import { updateUser } from "@/lib/db";
import { XP } from "@/lib/game";
import { bad, withUser } from "@/lib/http";
import { dueCards } from "@/lib/progress";
import { Rewards } from "@/lib/rewards";
import { creatureFor, grade, preview, retrievability, toCard } from "@/lib/srs";

function cardIndex() {
  const c = getCourse();
  const idx: Record<string, { front: string; back: string; concept: string; clip?: [number, number]; lessonId: string; region: string; regionId: string }> = {};
  for (const r of c.regions) for (const k of c.lessons[r.lessonId].cards) idx[k.id] = { ...k, lessonId: r.lessonId, region: r.name, regionId: r.id };
  return idx;
}

/** Fog creatures to face. Due cards by default (most faded first); ?region= narrows to one region;
 *  ?mode=scout gives the weakest cards when nothing is due; ?mode=boss&region= the weakest of a region, due or not;
 *  ?mode=ambush gives 3, preferring the region you are heading into. */
export const GET = withUser(async (u, req) => {
  const q = new URL(req.url).searchParams;
  const mode = q.get("mode") ?? "due"; const region = q.get("region");
  const idx = cardIndex(); const now = new Date();
  const R = (s: (typeof u.cards)[string]) => (toCard(s).reps === 0 ? 0.5 : retrievability(s, now));
  let list = mode === "scout" || mode === "boss" ? Object.values(u.cards) : dueCards(u, now);
  list = list.filter((s) => idx[s.cardId] && (!region || mode === "ambush" || idx[s.cardId].regionId === region));
  list.sort((a, b) => R(a) - R(b));
  if (mode === "ambush" && region) list.sort((a, b) => Number(idx[b.cardId].regionId === region) - Number(idx[a.cardId].regionId === region));
  const limit = mode === "ambush" ? 3 : mode === "scout" ? 5 : mode === "boss" ? 4 : 10;
  const total = list.length;
  const cards = list.slice(0, limit).map((s) => {
    const c = toCard(s);
    return { id: s.cardId, ...idx[s.cardId], ...creatureFor(s, now), intervals: preview(s, now), reps: c.reps,
      lastReview: c.last_review?.toISOString() ?? null, retrievability: R(s), due: c.due.getTime() <= now.getTime() };
  });
  return Response.json({ cards, total, deck: Object.keys(u.cards).length });
});

const B = z.object({ cardId: z.string(), rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]), scout: z.boolean().optional() });
export const POST = withUser(async (u, req) => {
  const p = B.safeParse(await req.json().catch(() => null));
  if (!p.success) return bad("bad body");
  if (!u.cards[p.data.cardId]) return bad("card not in your deck", 404);
  const out = await updateUser(u.id, (x) => {
    const g = grade(x.cards[p.data.cardId], p.data.rating);
    x.cards[p.data.cardId] = g.stored;
    x.reviewLog.push({ cardId: p.data.cardId, rating: p.data.rating, at: new Date().toISOString() });
    const r = new Rewards(x);
    // Flat reward for facing a creature, whatever the rating, so honest grading never costs anything.
    r.give(p.data.scout ? 5 : XP.reviewCard, "review");
    r.checkTotals();
    return { nextDue: g.nextDue, rewards: r.done() };
  });
  return Response.json(out);
});
