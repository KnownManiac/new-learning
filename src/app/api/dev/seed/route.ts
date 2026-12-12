import { getCourse } from "@/lib/course";
import { updateUser } from "@/lib/db";
import { withUser } from "@/lib/http";
import { grade, newCard } from "@/lib/srs";

/** Local testing only: puts the dev traveller part-way through the journey, with a mix of fading memories.
 *  ?cleared=N clears the first N regions. Enabled by ALLOW_DEV_LOGIN=1 outside production, dev user only. */
export const POST = withUser(async (u, req) => {
  if (process.env.NODE_ENV === "production" || process.env.ALLOW_DEV_LOGIN !== "1" || u.email !== "dev@localhost") return new Response("not found", { status: 404 });
  const n = Number(new URL(req.url).searchParams.get("cleared") ?? 3);
  const c = getCourse(); const day = 864e5; const now = Date.now();
  await updateUser(u.id, (x) => {
    x.placement = { score: 2, at: new Date(now - 20 * day).toISOString(), perRegion: {} }; x.track = "foundation";
    x.cards = {}; x.bosses = {}; x.lessons = {};
    c.regions.slice(0, n).forEach((r, ri) => {
      const L = c.lessons[r.lessonId];
      x.lessons[L.id] = { status: "done", watchedSec: L.duration, lastPos: L.duration, completedAt: new Date(now - (20 - ri * 5) * day).toISOString(), skippedQuestions: [], markers: [] };
      x.bosses[r.id] = { passed: true, attempts: 1, best: 3 };
      L.cards.forEach((k, ki) => {
        // a spread of histories so every creature kind shows up somewhere
        let s = newCard(k.id, new Date(now - 30 * day));
        const plans: [number, 1 | 2 | 3 | 4][][] = [
          [[30, 3], [26, 3], [18, 3]],          // ordinary, due → shade
          [[30, 1], [29, 3], [25, 1], [24, 3]], // lapsed twice → thornback
          [[40, 3]],                             // long overdue → hollow
          [[60, 4], [50, 4], [30, 4]],           // strong → stag / not due
        ];
        for (const [ago, rating] of plans[(ki + ri) % 4]) s = grade(s, rating, new Date(now - ago * day)).stored;
        x.cards[k.id] = s;
      });
    });
    const nxt = c.regions[n];
    if (nxt) x.lessons[nxt.lessonId] = { status: "open", watchedSec: 0, lastPos: 0, skippedQuestions: [], markers: [] };
  });
  return Response.json({ ok: true });
});
