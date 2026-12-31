import "server-only";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { AGENT_CARDS } from "../../content/agents/cards";
import type { AgentLessonSrc, LocationSrc } from "../../content/agents/types";
import { LOCATIONS, WORLD } from "../../content/agents/world";
import { getCourse, manifest } from "./course";
import { regionStatuses, type RegionStatus } from "./progress";
import { retrievability, toCard } from "./srs";
import { lessonLight, locationLight, locationOpen, rankFor, through, worldLight, worldTitle, WORLD_MAX } from "./light";
import type { AgentProgress, Course, Lesson, Region, UserRecord } from "./types";

/** The Agent AI world. Its lessons reuse the lesson player and tutor by presenting themselves as a
 * Course with one "region" per lesson; the map, gates and light are its own. */
const ALL: { l: AgentLessonSrc; loc: LocationSrc }[] = LOCATIONS.flatMap((loc) => loc.lessons.map((l) => ({ l, loc })));
const BY_ID = new Map(ALL.map((x) => [x.l.id, x]));

export const isAgentLesson = (id: string) => BY_ID.has(id);
export const agentLesson = (id: string) => BY_ID.get(id);
export const agentModules = () => Object.fromEntries(ALL.map(({ l }) => [l.id, l.module]));
export const blankAgents = (): AgentProgress => ({ gates: {} });

let cache: { at: number; course: Course } | null = null;
export function agentCourse(): Course {
  const at = ALL.reduce((m, { l }) => {
    const f = path.join(process.cwd(), "content", "lessons", `${l.id}.json`);
    return existsSync(f) ? Math.max(m, statSync(f).mtimeMs) : m;
  }, 0);
  if (cache && cache.at === at) return cache.course;
  const lessons: Record<string, Lesson> = {};
  const regions: Region[] = ALL.map(({ l, loc }, i) => {
    const m = manifest(l.id);
    lessons[l.id] = {
      id: l.id, regionId: l.id, title: l.title, subtitle: l.subtitle,
      video: m ? `/lessons/${l.id}.mp4` : "", captions: m ? `/lessons/${l.id}.vtt` : undefined, duration: m?.duration ?? 0,
      chapters: m?.chapters ?? [], script: m?.script ?? [], classmates: m?.classmates ?? [], quiz: [],
      cards: AGENT_CARDS.filter((c) => c.lesson === l.id).map((c) => ({ id: c.id, front: c.front, back: c.back, concept: l.id })),
    };
    return {
      id: l.id, name: loc.name, order: i, topic: l.title, lessonId: l.id, intro: loc.blurb, outro: "",
      boss: { name: loc.keeper?.name ?? "", title: loc.keeper?.title ?? "", taunt: "", questions: [] },
      badge: { id: loc.id, name: loc.name, desc: "" },
    };
  });
  const course: Course = { id: "agents", title: WORLD.name, tagline: WORLD.premise, regions, lessons, concepts: {}, placement: [] };
  cache = { at, course };
  return course;
}

/** A lesson opens when the gate before it is through; the first lesson of a place also needs that place open. */
export function agentStatuses(u: UserRecord): Record<string, RegionStatus> {
  const g = u.agents?.gates ?? {}; const out: Record<string, RegionStatus> = {};
  LOCATIONS.forEach((loc, li) => {
    const open = locationOpen(u, li);
    loc.lessons.forEach((l, k) => {
      const reach = k === 0 ? open : through(g[loc.lessons[k - 1].id]);
      out[l.id] = through(g[l.id]) ? "cleared" : !reach ? "locked" : u.lessons[l.id]?.status === "done" ? "lesson-done" : "open";
    });
  });
  return out;
}

export const courseOf = (lessonId: string) => (isAgentLesson(lessonId) ? agentCourse() : getCourse());
export const statusesOf = (u: UserRecord, c: Course) => (c.id === "agents" ? agentStatuses(u) : regionStatuses(u));

export function agentSnapshot(u: UserRecord) {
  const c = agentCourse(); const st = agentStatuses(u); const now = new Date();
  const next = ALL.find(({ l }) => st[l.id] === "open" || st[l.id] === "lesson-done");
  const cardLoc = new Map(AGENT_CARDS.map((k) => [k.id, BY_ID.get(k.lesson)?.loc.id]));
  const mine = Object.values(u.cards).filter((s) => cardLoc.has(s.cardId));
  const locations = LOCATIONS.map((loc) => {
    const lessons = loc.lessons.map((l) => ({
      id: l.id, code: l.code, title: l.title, status: st[l.id], ready: !!c.lessons[l.id].video, duration: c.lessons[l.id].duration,
      watched: u.lessons[l.id]?.watchedSec ?? 0, gate: u.agents?.gates[l.id] ? { passed: u.agents.gates[l.id].passed, given: u.agents.gates[l.id].given, light: u.agents.gates[l.id].light } : null,
      light: lessonLight(u, l.id),
    }));
    const deck = mine.filter((s) => cardLoc.get(s.cardId) === loc.id);
    const light = loc.built ? locationLight(u, loc) : null;
    return {
      id: loc.id, section: loc.section, name: loc.name, topic: loc.topic, blurb: loc.blurb, tint: loc.tint, pos: loc.pos, built: loc.built,
      keeper: loc.keeper ?? null, teaches: loc.teaches ?? [], lessons, light, rank: light ? rankFor(light.pct) : null,
      status: !loc.built ? "soon" as const : lessons.every((l) => l.status === "cleared") ? "cleared" as const : lessons.some((l) => l.status !== "locked") ? "open" as const : "locked" as const,
      due: deck.filter((s) => toCard(s).due <= now).length,
      memory: deck.length ? deck.reduce((a, s) => a + (toCard(s).reps ? retrievability(s, now) : 1), 0) / deck.length : null,
    };
  });
  return {
    world: { name: WORLD.name, premise: WORLD.premise },
    prologue: !u.agents?.prologueSeen,
    locations,
    total: worldLight(u), title: worldTitle(worldLight(u)), max: WORLD_MAX,
    next: next ? { lessonId: next.l.id, locationId: next.loc.id, action: st[next.l.id] === "lesson-done" ? "gate" as const : "lesson" as const } : null,
    due: mine.filter((s) => toCard(s).due <= now).length, deck: mine.length,
    run: u.agents?.run?.count ?? 0,
    sprint: u.agents?.sprint ?? { best: 0, bestCombo: 0, most: 0, plays: 0, light: 0 },
  };
}
export type AgentSnapshot = ReturnType<typeof agentSnapshot>;
