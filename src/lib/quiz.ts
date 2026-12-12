import "server-only";
import { getCourse } from "./course";
import type { QuizQuestion } from "./types";

export type QuizKind = "quiz" | "boss" | "placement";

/** The question set for a quiz: a lesson's quiz, a region's boss, or placement. */
export function questionSet(kind: QuizKind, scope: string): QuizQuestion[] | null {
  const c = getCourse();
  if (kind === "placement") return c.placement;
  if (kind === "quiz") return c.lessons[scope]?.quiz ?? null;
  return c.regions.find((r) => r.id === scope)?.boss.questions ?? null;
}

export function regionForConcept(concept: string) {
  return getCourse().concepts[concept]?.region;
}
