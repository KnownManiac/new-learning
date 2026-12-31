import type { LocationSrc } from "../../content/agents/types";
import { LOCATIONS } from "../../content/agents/world";
import type { GateRecord, UserRecord } from "./types";

/* Light: the Errand Road's points (design/agents-world.md section 4).
 * A lesson is worth up to 100: watched 10 + gate 60/40/25/10 + 10 x answer quality. It never goes down. */
export const WATCH = 10;
const GATE = [60, 40, 25];
export const REVISION_CAP = 20;
export const RANKS = [
  { name: "Unlit", at: 0 }, { name: "Ember", at: 40 }, { name: "Kindled", at: 60 }, { name: "Bright", at: 80 }, { name: "Beacon", at: 95 },
] as const;
export const OPEN_AT = 40;
export const WORLD_MAX = LOCATIONS.reduce((a, l) => a + l.lessons.length * 100, 0);
const TITLES: [number, string][] = [[1400, "Dawnwatcher"], [1100, "Keeper"], [700, "Wayfinder"], [300, "Lamplighter"], [0, "Lamp-carrier"]];

/** Light for one gate round. A replay's gate part is capped at 50. */
export function gateLight(misses: number, quality: number, given: boolean, replay: boolean) {
  const gate = given ? 10 : GATE[Math.min(2, misses)];
  return (replay ? Math.min(50, gate) : gate) + (given ? 0 : quality * 10);
}
export const runBonus = (run: number) => (run >= 4 ? 15 : run === 3 ? 10 : run === 2 ? 5 : 0);

export function lessonLight(u: UserRecord, id: string) {
  return (u.lessons[id]?.status === "done" ? WATCH : 0) + (u.agents?.gates[id]?.light ?? 0);
}
export function locationLight(u: UserRecord, loc: LocationSrc) {
  const max = loc.lessons.length * 100;
  const value = loc.lessons.reduce((a, l) => a + lessonLight(u, l.id) + (u.agents?.revision?.[l.id] ?? 0), 0) + (u.agents?.bonus?.[loc.id] ?? 0);
  return { value, max, pct: Math.min(100, Math.floor((100 * value) / max)) };
}
export function rankFor(pct: number) {
  let i = 0; RANKS.forEach((r, k) => { if (pct >= r.at) i = k; });
  const next = RANKS[i + 1];
  return { index: i, name: RANKS[i].name, next: next ? { name: next.name, at: next.at } : null };
}
/** Light still needed to reach a percentage of this location. */
export const lightTo = (l: { value: number; max: number }, pct: number) => Math.max(0, Math.ceil((pct * l.max) / 100) - l.value);

export const through = (g?: GateRecord) => !!g && (g.passed || g.given);
/** A location opens when every gate before it is through and that location is at least Ember. */
export function locationOpen(u: UserRecord, i: number): boolean {
  if (i === 0) return true;
  const prev = LOCATIONS[i - 1];
  return LOCATIONS[i].built && prev.lessons.every((l) => through(u.agents?.gates[l.id])) && locationLight(u, prev).pct >= OPEN_AT && locationOpen(u, i - 1);
}
export function worldLight(u: UserRecord) {
  return LOCATIONS.filter((l) => l.built).reduce((a, l) => a + locationLight(u, l).value, 0) + (u.agents?.sprint?.light ?? 0);
}
export const worldTitle = (light: number) => TITLES.find(([at]) => light >= at)![1];
