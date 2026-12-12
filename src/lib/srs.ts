import { createEmptyCard, fsrs, Rating, type Card, type Grade } from "ts-fsrs";
import type { StoredCard } from "./types";

/* FSRS spaced repetition. Cards are stored with ISO dates in the JSON store.
 * The legacy fsrs() API is deprecated in ts-fsrs 6 but stable and simple. */
const f = fsrs({ enable_fuzz: true, request_retention: 0.9 });

export function toCard(s: StoredCard): Card {
  const c = s.fsrs as Record<string, unknown>;
  return { ...(c as unknown as Card), due: new Date(c.due as string), last_review: c.last_review ? new Date(c.last_review as string) : undefined };
}

function store(cardId: string, c: Card): StoredCard {
  return { cardId, fsrs: { ...c, due: c.due.toISOString(), last_review: c.last_review ? c.last_review.toISOString() : undefined } };
}

export function newCard(cardId: string, now = new Date()): StoredCard {
  return store(cardId, createEmptyCard(now));
}

export function grade(s: StoredCard, rating: 1 | 2 | 3 | 4, now = new Date()) {
  const card = toCard(s);
  const wasDue = card.due.getTime() <= now.getTime() && card.reps > 0;
  const { card: next } = f.next(card, now, rating as Grade);
  return { stored: store(s.cardId, next), wasDue, nextDue: next.due.toISOString() };
}

/** Human-readable next interval for each rating, for the review buttons. */
export function preview(s: StoredCard, now = new Date()) {
  const card = toCard(s);
  const out: Record<number, string> = {};
  for (const r of [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy]) {
    const due = f.next(card, now, r as Grade).card.due.getTime() - now.getTime();
    const min = due / 60000;
    out[r] = min < 60 ? `${Math.max(1, Math.round(min))}m` : min < 1440 ? `${Math.round(min / 60)}h` : `${Math.round(min / 1440)}d`;
  }
  return out;
}

export function retrievability(s: StoredCard, now = new Date()) {
  const c = toCard(s);
  if (c.reps === 0) return 0;
  return f.retrievability(c, now);
}
