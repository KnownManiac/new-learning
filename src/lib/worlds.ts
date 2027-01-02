import "server-only";
import { WORLDS } from "../../content/worlds";
import { agentSnapshot } from "./agents";
import { snapshot } from "./progress";
import type { UserRecord } from "./types";

export interface WorldProgress { id: string; started: boolean; pct: number; lines: string[]; studs?: { lit: number; of: number } }

/** What each gate at the entrance says about this player. A new world adds its own line here. */
export function worldProgress(u: UserRecord): WorldProgress[] {
  const by: Record<string, () => Omit<WorldProgress, "id">> = {
    ml: () => {
      const s = snapshot(u); const n = s.regions.length;
      return { started: s.regions.some((r) => r.watched > 0 || r.status === "cleared"), pct: (100 * s.cleared) / n, lines: [`${s.cleared} of ${n} regions`, `${Math.round(s.mastery.overall * 100)}% mastery`], studs: { lit: s.cleared, of: n } };
    },
    agents: () => {
      const s = agentSnapshot(u); const open = s.locations.filter((l) => l.built); const lit = open.filter((l) => (l.rank?.index ?? 0) >= 1).length;
      return { started: s.total > 0 || open.some((l) => l.lessons.some((x) => x.watched > 0)), pct: Math.min(100, (100 * s.total) / s.max), lines: [`${s.total} light`, `${lit} of ${open.length} places lit`] };
    },
  };
  return WORLDS.filter((w) => w.href && by[w.id]).map((w) => ({ id: w.id, ...by[w.id]() }));
}
