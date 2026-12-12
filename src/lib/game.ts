import type { UserRecord } from "./types";

/** Levels: XP needed grows gently so early levels come quickly. */
export const LEVELS = [
  "Wanderer", "Apprentice", "Pathfinder", "Journeyman", "Cartographer", "Scholar",
  "Lorekeeper", "Sage", "Archmage", "Keeper of the Black Box",
];
export function levelFor(xp: number) {
  let level = 1, need = 200, floor = 0;
  while (xp >= floor + need) { floor += need; level++; need = Math.round(need * 1.25 / 10) * 10; }
  const title = LEVELS[Math.min(LEVELS.length - 1, Math.floor((level - 1) / 2))];
  return { level, title, into: xp - floor, need };
}

export const XP = {
  lessonComplete: 120,
  quizCorrect: 15,
  quizPerfect: 50,
  reviewCard: 10,
  reviewOverdue: 15, // remembering pays more
  bossWin: 250,
  questionWatched: 5,
  tutorQuestion: 8,
  placement: 60,
};

export function today(d = new Date()) {
  return d.toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
}

/** Count today's activity toward the streak. */
export function touchStreak(u: UserRecord, now = new Date()) {
  const t = today(now);
  if (u.streak.last === t) return false;
  const y = new Date(now); y.setDate(y.getDate() - 1);
  u.streak.count = u.streak.last === today(y) ? u.streak.count + 1 : 1;
  u.streak.last = t;
  u.streak.best = Math.max(u.streak.best, u.streak.count);
  return true;
}

export function award(u: UserRecord, amount: number, reason: string) {
  u.xp += amount;
  u.shards += Math.round(amount / 4);
  u.xpLog.push({ at: new Date().toISOString(), amount, reason });
  if (u.xpLog.length > 500) u.xpLog.splice(0, u.xpLog.length - 500);
  touchStreak(u);
}

export const BADGES: Record<string, { name: string; desc: string; icon: string }> = {
  "first-steps": { name: "First Steps", desc: "Finished your first lesson", icon: "boot" },
  "hype-buster": { name: "Hype Buster", desc: "Caught Barnaby overselling 5 times", icon: "potion" },
  "curious-mind": { name: "Curious Mind", desc: "Asked Old Quill 10 questions", icon: "quill" },
  "iron-memory": { name: "Iron Memory", desc: "Reviewed 50 cards", icon: "anvil" },
  "week-walker": { name: "Week Walker", desc: "7-day streak", icon: "flame" },
  "fog-lifter": { name: "Fog Lifter", desc: "Cleared every region", icon: "lantern" },
};

export function newUser(id: string, email: string, name: string, picture?: string): UserRecord {
  return {
    id, email, name, picture, createdAt: new Date().toISOString(),
    settings: { classmates: true, voices: true, focusMode: false, sfx: true, music: false },
    xp: 0, shards: 0, streak: { count: 0, best: 0 },
    lessons: {}, bosses: {}, cards: {}, reviewLog: [], quizLog: [], tutorLog: [],
    badges: {}, journal: [], xpLog: [],
  };
}
