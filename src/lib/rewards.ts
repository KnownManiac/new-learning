import "server-only";
import { getCourse } from "./course";
import { award, BADGES, levelFor } from "./game";
import type { UserRecord } from "./types";

/** Collects XP, badges and level-ups during one request so the UI can celebrate them. */
export class Rewards {
  xp = 0; shards = 0; badges: { id: string; name: string; desc: string }[] = []; levelUp: null | { level: number; title: string } = null;
  private startLevel: number;
  constructor(private u: UserRecord) { this.startLevel = levelFor(u.xp).level; }
  give(amount: number, reason: string) {
    award(this.u, amount, reason);
    this.xp += amount; this.shards += Math.round(amount / 4);
    return this;
  }
  badge(id: string, meta?: { name: string; desc: string }) {
    if (this.u.badges[id]) return this;
    this.u.badges[id] = new Date().toISOString();
    const m = meta ?? BADGES[id];
    this.badges.push({ id, name: m?.name ?? id, desc: m?.desc ?? "" });
    return this;
  }
  /** Badges that depend on running totals. */
  checkTotals() {
    const u = this.u;
    if (u.streak.count >= 7) this.badge("week-walker");
    if (u.reviewLog.length >= 50) this.badge("iron-memory");
    if (u.tutorLog.length >= 10) this.badge("curious-mind");
    const c = getCourse();
    const hype = new Set([...Object.values(c.lessons).flatMap((l) => l.quiz), ...c.regions.flatMap((r) => r.boss.questions)].filter((q) => q.speaker === "barnaby").map((q) => q.id));
    if (new Set(u.quizLog.filter((q) => q.correct && hype.has(q.qid)).map((q) => q.qid)).size >= 5) this.badge("hype-buster");
    return this;
  }
  done() {
    const lv = levelFor(this.u.xp);
    if (lv.level > this.startLevel) this.levelUp = { level: lv.level, title: lv.title };
    return { xp: this.xp, shards: this.shards, badges: this.badges, levelUp: this.levelUp, totalXp: this.u.xp, streak: this.u.streak.count };
  }
}
