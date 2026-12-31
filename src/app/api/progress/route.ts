import { z } from "zod";
import { courseOf, isAgentLesson, statusesOf } from "@/lib/agents";
import { updateUser } from "@/lib/db";
import { touchStreak, XP } from "@/lib/game";
import { bad, withUser } from "@/lib/http";
import { Rewards } from "@/lib/rewards";
import { newCard } from "@/lib/srs";
import type { LessonProgress } from "@/lib/types";

const Body = z.discriminatedUnion("type", [
  z.object({ type: z.literal("tick"), lessonId: z.string(), pos: z.number().min(0), watched: z.number().min(0) }),
  z.object({ type: z.literal("complete"), lessonId: z.string() }),
  z.object({ type: z.literal("skip"), lessonId: z.string(), eventId: z.string() }),
  z.object({ type: z.literal("question-watched"), lessonId: z.string(), eventId: z.string() }),
  z.object({ type: z.literal("marker"), lessonId: z.string(), t: z.number(), note: z.string().max(300) }),
]);

const blank = (): LessonProgress => ({ status: "open", watchedSec: 0, lastPos: 0, skippedQuestions: [], markers: [] });

export const POST = withUser(async (u, req) => {
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return bad("bad body");
  const b = p.data;
  const course = courseOf(b.lessonId);
  const lesson = course.lessons[b.lessonId];
  if (!lesson) return bad("no such lesson", 404);
  const region = course.regions.find((r) => r.lessonId === lesson.id)!;
  if (statusesOf(u, course)[region.id] === "locked") return bad("this region is still locked", 403);

  const out = await updateUser(u.id, (x) => {
    const lp = (x.lessons[b.lessonId] ??= blank());
    const r = new Rewards(x);
    if (b.type === "tick") {
      lp.lastPos = Math.min(b.pos, lesson.duration);
      // Watched time only grows by what real playback could cover (no seeking to the end).
      lp.watchedSec = Math.min(lesson.duration, Math.max(lp.watchedSec, Math.min(b.watched, lp.watchedSec + 40)));
    } else if (b.type === "skip") {
      if (!lp.skippedQuestions.includes(b.eventId)) lp.skippedQuestions.push(b.eventId);
    } else if (b.type === "question-watched") {
      const key = `q:${b.lessonId}:${b.eventId}`;
      if (!isAgentLesson(b.lessonId) && !x.xpLog.some((l) => l.reason === key)) r.give(XP.questionWatched, key);
    } else if (b.type === "marker") {
      lp.markers.push({ t: b.t, note: b.note });
    } else if (b.type === "complete") {
      const skippedSec = lesson.classmates.filter((c) => lp.skippedQuestions.includes(c.id)).reduce((s, c) => s + (c.t1 - c.t0), 0);
      if (lp.status === "done") return { already: true, rewards: r.done() };
      if (lp.watchedSec < 0.8 * (lesson.duration - skippedSec)) return { notYet: true, watched: lp.watchedSec, need: 0.8 * (lesson.duration - skippedSec) };
      lp.status = "done"; lp.completedAt = new Date().toISOString();
      // The Agent AI world pays in Light, not XP.
      if (isAgentLesson(lesson.id)) touchStreak(x); else r.give(XP.lessonComplete, `lesson:${lesson.id}`);
      for (const c of lesson.cards) x.cards[c.id] ??= newCard(c.id);
      r.badge("first-steps");
      r.checkTotals();
      return { completed: true, cardsAdded: lesson.cards.length, rewards: r.done() };
    }
    return { ok: true, rewards: r.done() };
  });
  return Response.json(out);
});
