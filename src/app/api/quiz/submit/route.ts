import { z } from "zod";
import { getCourse } from "@/lib/course";
import { updateUser } from "@/lib/db";
import { XP } from "@/lib/game";
import { bad, withUser } from "@/lib/http";
import { regionStatuses } from "@/lib/progress";
import { questionSet } from "@/lib/quiz";
import { Rewards } from "@/lib/rewards";

const B = z.object({ kind: z.enum(["quiz", "boss", "placement"]), scope: z.string(), answers: z.record(z.string(), z.number().int()) });

export const POST = withUser(async (u, req) => {
  const p = B.safeParse(await req.json().catch(() => null));
  if (!p.success) return bad("bad body");
  const { kind, scope, answers } = p.data;
  const qs = questionSet(kind, scope);
  if (!qs) return bad("no such quiz", 404);
  const course = getCourse();
  if (kind === "boss") {
    const st = regionStatuses(u)[scope];
    if (st !== "lesson-done" && st !== "cleared") return bad("finish the lesson before the checkpoint", 403);
  }
  const graded = qs.map((q) => ({ id: q.id, concept: q.concept, correct: answers[q.id] === q.answer, answered: q.id in answers }));
  const score = graded.filter((g) => g.correct).length;
  const total = qs.length;

  const out = await updateUser(u.id, (x) => {
    const r = new Rewards(x);
    const at = new Date().toISOString();
    for (const g of graded) if (g.answered) x.quizLog.push({ lessonId: kind === "quiz" ? scope : "", qid: g.id, correct: g.correct, concept: g.concept, at, kind });
    let extra: Record<string, unknown> = {};
    if (kind === "quiz") {
      const lp = x.lessons[scope];
      const firstTime = lp && lp.quizBest === undefined;
      if (lp) lp.quizBest = Math.max(lp.quizBest ?? 0, score / total);
      r.give(score * (firstTime ? XP.quizCorrect : Math.round(XP.quizCorrect / 3)), `quiz:${scope}`);
      if (score === total && firstTime) r.give(XP.quizPerfect, `perfect:${scope}`);
    } else if (kind === "boss") {
      const region = course.regions.find((rg) => rg.id === scope)!;
      const b = (x.bosses[scope] ??= { passed: false, attempts: 0, best: 0 });
      b.attempts++; b.best = Math.max(b.best, score);
      const passed = score >= Math.ceil(total * 2 / 3);
      if (passed && !b.passed) {
        b.passed = true;
        r.give(XP.bossWin, `boss:${scope}`);
        r.badge(region.badge.id, region.badge);
        if (course.regions.every((rg) => x.bosses[rg.id]?.passed)) r.badge("fog-lifter");
        const next = course.regions[region.order + 1];
        extra = { passed: true, outro: region.outro, unlocked: next ? { id: next.id, name: next.name, intro: next.intro } : null };
      } else extra = { passed, retry: !passed };
    } else {
      const per: Record<string, number> = {};
      for (const g of graded) { const reg = course.concepts[g.concept]?.region; if (reg) per[reg] = (per[reg] ?? 0) + (g.correct ? 1 : 0); }
      const first = !x.placement;
      x.placement = { score, at, perRegion: per };
      x.track = score >= 5 ? "fast" : "foundation";
      if (first) r.give(XP.placement, "placement");
      extra = { track: x.track, perRegion: per };
    }
    r.checkTotals();
    return { score, total, results: graded, ...extra, rewards: r.done() };
  });
  return Response.json(out);
});
