export type Speaker = "quill" | "pip" | "lyra" | "brom" | "kestrel" | "barnaby" | "you";

export interface Settings {
  classmates: boolean; // classmate questions in videos and chime-ins in the tutor
  voices: boolean; // classmates speak in their own voices (else captions only)
  focusMode: boolean; // hide the world, show just the path
  sfx: boolean;
  music: boolean;
}

export interface LessonProgress {
  status: "locked" | "open" | "done";
  watchedSec: number;
  lastPos: number;
  completedAt?: string;
  quizBest?: number;
  skippedQuestions: string[];
  markers: { t: number; note: string }[]; // doubts saved on the timeline
}

export interface StoredCard {
  cardId: string;
  fsrs: Record<string, unknown>; // ts-fsrs Card, dates as ISO strings
}

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  picture?: string;
  createdAt: string;
  settings: Settings;
  track?: "foundation" | "fast"; // set by the placement quiz
  placement?: { score: number; at: string; perRegion: Record<string, number> };
  xp: number;
  shards: number;
  streak: { count: number; last?: string; best: number };
  lessons: Record<string, LessonProgress>;
  bosses: Record<string, { passed: boolean; attempts: number; best: number }>;
  cards: Record<string, StoredCard>;
  reviewLog: { cardId: string; rating: number; at: string }[];
  quizLog: { lessonId: string; qid: string; correct: boolean; concept: string; at: string; kind: "quiz" | "boss" | "review" | "placement" }[];
  tutorLog: { lessonId: string; t: number; question: string; concepts: string[]; at: string }[];
  badges: Record<string, string>;
  journal: { at: string; report: JournalReport }[];
  xpLog: { at: string; amount: number; reason: string }[];
}

export interface JournalReport {
  title: string;
  summary: string;
  mastered: { concept: string; why: string }[];
  shaky: { concept: string; why: string; action: string }[];
  patterns: string[];
  nextSteps: { label: string; href?: string }[];
  quillNote: string;
}

// ---------- course content ----------
export interface Course {
  id: string;
  title: string;
  tagline: string;
  regions: Region[];
  lessons: Record<string, Lesson>;
  concepts: Record<string, { name: string; region: string }>;
  placement: QuizQuestion[];
}

export interface Region {
  id: string;
  name: string;
  order: number;
  topic: string;
  lessonId: string;
  intro: string; // Old Quill's story beat on arrival
  outro: string; // beat on clearing the region
  boss: { name: string; title: string; taunt: string; questions: QuizQuestion[] };
  badge: { id: string; name: string; desc: string };
}

export interface QuizQuestion {
  id: string;
  q: string;
  options: string[];
  answer: number;
  explain: string;
  concept: string;
  clip?: [number, number]; // seconds in the lesson video that teach it
  lessonId?: string;
  speaker?: Speaker; // e.g. "Barnaby claims X, true or false?"
}

export interface ClassmateEvent {
  id: string;
  speaker: Speaker;
  question: string;
  t0: number; // hand goes up
  t1: number; // Guide's answer ends
}

export interface ScriptLine {
  t0: number;
  t1: number;
  speaker: Speaker;
  text: string;
  section: string;
}

export interface Lesson {
  id: string;
  regionId: string;
  title: string;
  subtitle: string;
  video: string;
  poster?: string;
  captions?: string;
  duration: number;
  chapters: { t: number; title: string }[];
  script: ScriptLine[];
  classmates: ClassmateEvent[];
  quiz: QuizQuestion[];
  cards: { id: string; front: string; back: string; concept: string; clip?: [number, number] }[];
  deepDive?: string; // extra for the fast track
}
