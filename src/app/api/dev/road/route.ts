import { agentCourse, blankAgents } from "@/lib/agents";
import { updateUser } from "@/lib/db";
import { withUser } from "@/lib/http";
import { grade, newCard } from "@/lib/srs";
import { LOCATIONS } from "../../../../../content/agents/world";

/** Local testing only: puts the dev traveller part-way up the Errand Road.
 *  ?gates=N passes the first N gates; ?ready=1 also marks the next lesson watched, so its gate is waiting. */
export const POST = withUser(async (u, req) => {
  if (process.env.NODE_ENV === "production" || process.env.ALLOW_DEV_LOGIN !== "1" || u.email !== "dev@localhost") return new Response("not found", { status: 404 });
  const q = new URL(req.url).searchParams; const n = Number(q.get("gates") ?? 0); const ready = q.get("ready") === "1";
  const c = agentCourse(); const all = LOCATIONS.flatMap((l) => l.lessons); const day = 864e5; const now = Date.now();
  await updateUser(u.id, (x) => {
    x.agents = { ...blankAgents(), prologueSeen: q.get("prologue") !== "1" };
    for (const k of Object.keys(x.cards)) if (k.startsWith("ag-")) delete x.cards[k];
    for (const l of all) delete x.lessons[l.id];
    all.slice(0, n + (ready ? 1 : 0)).forEach((l, i) => {
      const L = c.lessons[l.id];
      x.lessons[l.id] = { status: "done", watchedSec: L.duration, lastPos: L.duration, completedAt: new Date(now - 3 * day).toISOString(), skippedQuestions: [], markers: [] };
      L.cards.forEach((k, ki) => { x.cards[k.id] = ki % 2 ? newCard(k.id, new Date(now)) : grade(newCard(k.id, new Date(now - 9 * day)), 3, new Date(now - 9 * day)).stored; });
      if (i < n) x.agents!.gates[l.id] = { misses: 0, near: false, passed: i % 5 !== 3, given: i % 5 === 3, light: [90, 70, 80, 10, 55][i % 5], quality: 3, log: [] };
    });
  });
  return Response.json({ ok: true });
});
