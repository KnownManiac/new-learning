import "server-only";
import { getCourse } from "./course";
import { BADGES, levelFor } from "./game";
import { creatureFor, retrievability, toCard } from "./srs";
import type { UserRecord } from "./types";

export type RegionStatus = "locked" | "open" | "lesson-done" | "cleared";

export function regionStatuses(u: UserRecord) {
  const course = getCourse();
  const out: Record<string, RegionStatus> = {};
  course.regions.forEach((r, i) => {
    if (u.bosses[r.id]?.passed) out[r.id] = "cleared";
    else if (u.lessons[r.lessonId]?.status === "done") out[r.id] = "lesson-done";
    else if (i === 0) out[r.id] = "open";
    else {
      const prev = course.regions[i - 1];
      const prevClear = u.bosses[prev.id]?.passed;
      // Fast track: placement showed you know everything before this region.
      const skipAhead = u.track === "fast" && course.regions.slice(0, i).every((p) => (u.placement?.perRegion[p.id] ?? 0) >= 1);
      out[r.id] = prevClear || skipAhead ? "open" : "locked";
    }
  });
  return out;
}

/** Per-concept mastery in 0..1 from recent quiz answers and card memory. */
export function mastery(u: UserRecord, now = new Date()) {
  const course = getCourse();
  const by: Record<string, { score: number; n: number }> = {};
  const attempts: Record<string, boolean[]> = {};
  for (const a of u.quizLog) (attempts[a.concept] ??= []).push(a.correct);
  const cardConcept: Record<string, string> = {};
  for (const l of Object.values(course.lessons)) for (const c of l.cards) cardConcept[c.id] = c.concept;
  const mem: Record<string, number[]> = {};
  for (const s of Object.values(u.cards)) {
    const c = cardConcept[s.cardId];
    if (c && toCard(s).reps > 0) (mem[c] ??= []).push(retrievability(s, now));
  }
  for (const concept of Object.keys(course.concepts)) {
    const a = (attempts[concept] ?? []).slice(-5);
    const m = mem[concept] ?? [];
    if (!a.length && !m.length) continue;
    let w = 0, s = 0;
    a.forEach((ok, i) => { const wt = 1 + i * 0.5; w += wt; s += wt * (ok ? 1 : 0); });
    const quiz = w ? s / w : null;
    const memAvg = m.length ? m.reduce((x, y) => x + y, 0) / m.length : null;
    const score = quiz !== null && memAvg !== null ? 0.6 * quiz + 0.4 * memAvg : (quiz ?? memAvg ?? 0);
    by[concept] = { score, n: a.length + m.length };
  }
  const vals = Object.values(by);
  const total = Object.keys(course.concepts).length;
  // Overall: average over all concepts, unseen ones count as zero, so the ring fills as you travel.
  const overall = vals.reduce((x, v) => x + v.score, 0) / total;
  return { overall, byConcept: by };
}

export function dueCards(u: UserRecord, now = new Date()) {
  // (cards whose id starts with ag- belong to the Agent AI world, which has its own revision)
  return Object.values(u.cards).filter((s) => !s.cardId.startsWith("ag-") && toCard(s).due.getTime() <= now.getTime());
}

/** Where the fog creatures are, how bright each region's memory is, and when the next one appears. */
function fog(u: UserRecord) {
  const course = getCourse();
  const regionOf: Record<string, string> = {};
  for (const r of course.regions) for (const k of course.lessons[r.lessonId].cards) regionOf[k.id] = r.id;
  const now = new Date();
  const dueByRegion: Record<string, { count: number; top: string[] }> = {};
  const mem: Record<string, number[]> = {};
  let nextDue: string | null = null;
  for (const s of Object.values(u.cards)) {
    const rid = regionOf[s.cardId]; if (!rid) continue;
    const c = toCard(s);
    if (c.due.getTime() <= now.getTime()) {
      const d = (dueByRegion[rid] ??= { count: 0, top: [] });
      d.count++; d.top.push(creatureFor(s, now).creature);
    } else if (!nextDue || c.due.toISOString() < nextDue) nextDue = c.due.toISOString();
    (mem[rid] ??= []).push(c.reps === 0 ? 1 : retrievability(s, now));
  }
  const rank: Record<string, number> = { thornback: 0, hollow: 1, fogmoth: 2, shade: 3, wisp: 4, stag: 5 };
  for (const d of Object.values(dueByRegion)) d.top = d.top.sort((a, b) => rank[a] - rank[b]).slice(0, 3);
  const memoryByRegion = Object.fromEntries(Object.entries(mem).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length]));
  return { dueByRegion, memoryByRegion, nextDue };
}

export function snapshot(u: UserRecord) {
  const course = getCourse();
  const st = regionStatuses(u);
  const lv = levelFor(u.xp);
  const m = mastery(u);
  const next = course.regions.find((r) => st[r.id] === "open" || st[r.id] === "lesson-done");
  const nextStop = next && {
    regionId: next.id, name: next.name, lessonId: next.lessonId,
    action: st[next.id] === "lesson-done" ? "boss" : "lesson",
    title: course.lessons[next.lessonId].title,
    resumeAt: u.lessons[next.lessonId]?.lastPos ?? 0,
    duration: course.lessons[next.lessonId].duration,
    ready: !!course.lessons[next.lessonId].video,
  };
  return {
    user: { name: u.name, email: u.email, picture: u.picture, settings: u.settings, track: u.track ?? null, placed: !!u.placement },
    xp: u.xp, shards: u.shards, level: lv, streak: u.streak,
    regions: course.regions.map((r) => ({
      id: r.id, name: r.name, topic: r.topic, lessonId: r.lessonId, status: st[r.id],
      ready: !!course.lessons[r.lessonId].video,
      watched: u.lessons[r.lessonId]?.watchedSec ?? 0, duration: course.lessons[r.lessonId].duration,
      boss: { name: r.boss.name, title: r.boss.title, ...(u.bosses[r.id] ?? { passed: false, attempts: 0, best: 0 }) },
    })),
    cleared: course.regions.filter((r) => st[r.id] === "cleared").length,
    nextStop: nextStop ?? null,
    due: dueCards(u).length,
    ...fog(u),
    deck: Object.keys(u.cards).filter((k) => !k.startsWith("ag-")).length,
    mastery: { overall: m.overall, byConcept: m.byConcept },
    badges: Object.entries(u.badges).map(([id, at]) => ({ id, at, ...(BADGES[id] ?? course.regions.find((r) => r.badge.id === id)?.badge ?? { name: id, desc: "" }) })),
  };
}
export type Snapshot = ReturnType<typeof snapshot>;
