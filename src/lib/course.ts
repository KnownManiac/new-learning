import "server-only";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { CONCEPTS, PLACEMENT, REGIONS, STORY, type Q } from "../../content/course";
import type { ClassmateEvent, Course, Lesson, QuizQuestion, Region, ScriptLine } from "./types";

export type Manifest = { id: string; duration: number; chapters: { t: number; title: string }[]; script: ScriptLine[]; classmates: ClassmateEvent[] };

let cache: { at: number; course: Course } | null = null;

export function manifest(id: string): Manifest | null {
  const f = path.join(process.cwd(), "content", "lessons", `${id}.json`);
  if (!existsSync(f)) return null;
  return JSON.parse(readFileSync(f, "utf8"));
}

function clipFor(m: Manifest | null, ch?: string): [number, number] | undefined {
  if (!m || !ch) return undefined;
  const i = m.chapters.findIndex((c) => c.title === ch);
  if (i < 0) return undefined;
  return [m.chapters[i].t, m.chapters[i + 1]?.t ?? m.duration];
}

function q(src: Q, m: Manifest | null, lessonId?: string): QuizQuestion {
  const { ch, ...rest } = src;
  return { ...rest, clip: clipFor(m, ch), lessonId };
}

/** Builds the course from content/course.ts plus whichever lesson videos are rendered. */
export function getCourse(): Course {
  const stamp = Math.max(0, ...REGIONS.map((r) => {
    const f = path.join(process.cwd(), "content", "lessons", `${r.lessonId}.json`);
    return existsSync(f) ? statSync(f).mtimeMs : 0;
  }));
  if (cache && cache.at === stamp) return cache.course;
  const lessons: Record<string, Lesson> = {};
  const regions: Region[] = REGIONS.map((r, i) => {
    const m = manifest(r.lessonId);
    lessons[r.lessonId] = {
      id: r.lessonId, regionId: r.id, title: r.title, subtitle: r.subtitle,
      video: m ? `/lessons/${r.lessonId}.mp4` : "",
      captions: m ? `/lessons/${r.lessonId}.vtt` : undefined,
      duration: m?.duration ?? 0,
      chapters: m?.chapters ?? [], script: m?.script ?? [], classmates: m?.classmates ?? [],
      quiz: r.quiz.map((x) => q(x, m, r.lessonId)),
      cards: r.cards.map(({ ch, ...c }) => ({ ...c, clip: clipFor(m, ch) })),
      deepDive: r.deepDive,
    };
    return {
      id: r.id, name: r.name, order: i, topic: r.topic, lessonId: r.lessonId, intro: r.intro, outro: r.outro,
      boss: { ...r.boss, questions: r.boss.questions.map((x) => q(x, m, r.lessonId)) },
      badge: r.badge,
    };
  });
  const course: Course = {
    id: "how-ai-works", title: "How AI Works, Visually", tagline: "Seven regions. One storm. Find out what's inside the Black Box.",
    regions, lessons, concepts: CONCEPTS, placement: PLACEMENT.map((x) => q(x, null)),
  };
  cache = { at: stamp, course };
  return course;
}

export const story = STORY;

export function lessonById(id: string) {
  return getCourse().lessons[id];
}

export function regionOfLesson(id: string) {
  return getCourse().regions.find((r) => r.lessonId === id);
}

/** Strip answers before sending questions to the browser. */
export function publicQuestion(x: QuizQuestion) {
  const { answer: _a, explain: _e, ...rest } = x;
  void _a; void _e;
  return rest;
}
