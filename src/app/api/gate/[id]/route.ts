import { z } from "zod";
import { agentLesson, agentStatuses, blankAgents } from "@/lib/agents";
import { requireUser } from "@/lib/auth";
import { updateUser } from "@/lib/db";
import { overBudget } from "@/lib/budget";
import { touchStreak } from "@/lib/game";
import { bad } from "@/lib/http";
import { judge, JudgeError } from "@/lib/judge";
import { gateLight, lightTo, locationLight, locationOpen, rankFor, runBonus, through, worldLight } from "@/lib/light";
import type { GateRecord, UserRecord } from "@/lib/types";
import { LOCATIONS } from "../../../../../content/agents/world";
import type { LocationSrc } from "../../../../../content/agents/types";

const blank = (): GateRecord => ({ misses: 0, near: false, passed: false, given: false, light: 0, quality: 0, log: [] });
const ring = (u: UserRecord, loc: LocationSrc) => {
  const l = locationLight(u, loc); const r = rankFor(l.pct);
  return { ...l, rank: r.name, rankIndex: r.index, next: r.next ? { name: r.next.name, need: lightTo(l, r.next.at) } : null };
};

export async function GET(_req: Request, ctx: RouteContext<"/api/gate/[id]">) {
  try {
    const u = await requireUser(); const { id } = await ctx.params;
    const a = agentLesson(id); if (!a) return bad("no such gate", 404);
    const st = agentStatuses(u)[id]; const g = u.agents?.gates[id];
    const i = a.loc.lessons.indexOf(a.l);
    return Response.json({
      lesson: { id, code: a.l.code, title: a.l.title }, location: { id: a.loc.id, name: a.loc.name, tint: a.loc.tint }, keeper: a.loc.keeper,
      question: a.l.gate.q, status: st, replay: through(g), misses: g?.misses ?? 0, light: g?.light ?? 0,
      hint: g?.misses === 1 ? a.l.gate.hint1 : g?.misses === 2 ? a.l.gate.hint2 : null,
      mood: i / Math.max(1, a.loc.lessons.length - 1), ring: ring(u, a.loc), settings: u.settings,
    });
  } catch (e) { if (e instanceof Response) return e; throw e; }
}

const B = z.object({ answer: z.string().max(2000) });

/** One turn at the gate. Claude judges the answer; misses, light and what opens next are decided here. */
export async function POST(req: Request, ctx: RouteContext<"/api/gate/[id]">) {
  try {
    const u = await requireUser(); const { id } = await ctx.params;
    const a = agentLesson(id); if (!a) return bad("no such gate", 404);
    const p = B.safeParse(await req.json().catch(() => null)); if (!p.success) return bad("bad body");
    const st = agentStatuses(u)[id];
    if (st === "locked" || st === "open") return bad("watch the lesson first", 403);
    const { gate } = a.l;
    const broke = overBudget(u.id); if (broke) return bad(broke, 429);
    let v;
    try { v = await judge(u.id, gate.q, gate.rubric, gate.answer, p.data.answer); }
    catch (e) { if (e instanceof JudgeError) return bad("The keeper couldn't hear you. That one doesn't count, try again.", 503); throw e; }

    const out = await updateUser(u.id, (x) => {
      const ag = (x.agents ??= blankAgents()); const g = (ag.gates[id] ??= blank());
      const replay = through(g); const before = ring(x, a.loc); const li = LOCATIONS.indexOf(a.loc);
      const nextOpen = () => li + 1 < LOCATIONS.length && locationOpen(x, li + 1);
      const wasOpen = nextOpen(); const wasDone = a.loc.lessons.every((l) => through(ag.gates[l.id]));
      g.log.push({ answer: p.data.answer.slice(0, 500), score: v.score, at: new Date().toISOString() }); if (g.log.length > 12) g.log.shift();
      const base = { score: v.score, praise: v.praise };

      if (v.score < 2 && v.score === 1 && !g.near) { g.near = true; return { ...base, result: "near" as const, misses: g.misses, nudge: v.nudge }; }
      if (v.score < 2 && g.misses < 2) {
        g.misses++; if (!replay) ag.run = { count: 0, at: new Date().toISOString() };
        return { ...base, result: "miss" as const, misses: g.misses, hint: g.misses === 1 ? gate.hint1 : gate.hint2 };
      }
      const given = v.score < 2; const tries = given ? 3 : g.misses + 1;
      const parts = { gate: gateLight(g.misses, 0, given, replay), quality: given ? 0 : v.score * 10, bonus: 0 };
      let run = 0;
      if (!replay) {
        const last = ag.run && Date.now() - Date.parse(ag.run.at) < 2 * 36e5 ? ag.run.count : 0;
        run = !given && g.misses === 0 ? last + 1 : 0;
        ag.run = { count: run, at: new Date().toISOString() }; ag.bestRun = Math.max(ag.bestRun ?? 0, run);
        parts.bonus = runBonus(run); if (parts.bonus) (ag.bonus ??= {})[a.loc.id] = (ag.bonus[a.loc.id] ?? 0) + parts.bonus;
      }
      const old = g.light;
      g.light = Math.max(g.light, parts.gate + parts.quality); g.quality = Math.max(g.quality, v.score);
      if (given) g.given = g.given || !g.passed; else { g.passed = true; g.given = false; }
      g.misses = 0; g.near = false; g.at = new Date().toISOString(); touchStreak(x);
      const after = ring(x, a.loc); const done = a.loc.lessons.every((l) => through(ag.gates[l.id]));
      const crossed = [100, 75, 50, 25].find((m) => before.pct < m && after.pct >= m) ?? null;
      const nl = a.loc.lessons[a.loc.lessons.indexOf(a.l) + 1]; const nloc = LOCATIONS[li + 1];
      return {
        ...base, result: given ? "given" as const : "pass" as const, tries, replay, run, answer: gate.answer, parts,
        gained: g.light - old + parts.bonus, before, after, world: worldLight(x),
        crossed, rankUp: after.rankIndex > before.rankIndex, locationDone: done && !wasDone, opened: !wasOpen && nextOpen() ? { id: nloc.id, name: nloc.name } : null,
        blocked: done && nloc?.built && !nextOpen() ? { name: nloc.name, need: lightTo(after, 40) } : null,
        nextLesson: nl ? { id: nl.id, code: nl.code, title: nl.title } : nextOpen() && nloc.lessons[0] ? { id: nloc.lessons[0].id, code: nloc.lessons[0].code, title: nloc.lessons[0].title } : null,
      };
    });
    return Response.json(out);
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[gate]", e instanceof Error ? e.message : e);
    return bad("server error", 500);
  }
}
