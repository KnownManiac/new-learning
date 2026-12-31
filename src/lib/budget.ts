import "server-only";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DATA_DIR } from "./db";

/* What the live AI and voices cost, counted as they are used, with hard stops. Everyone who plays spends the
 * owner's keys, so each player has a daily limit and the whole game has a daily and a monthly one.
 * Limits come from the environment (dollars); without them, a local copy has none. The check runs before each
 * call, so one call already under way can finish slightly over a limit. */
const FILE = path.join(DATA_DIR, "usage.json");
const lim = (n: string) => { const v = Number(process.env[n]); return process.env[n] && Number.isFinite(v) ? v : Infinity; };
type Usage = { month: string; monthUsd: number; day: string; dayUsd: number; users: Record<string, number>; kinds: Record<string, { n: number; usd: number }>; joined: number };
let cache: Usage | null = null;

function now(): Usage {
  if (!cache) { try { cache = existsSync(FILE) ? (JSON.parse(readFileSync(FILE, "utf8")) as Usage) : null; } catch { cache = null; } }
  const day = new Date().toISOString().slice(0, 10), month = day.slice(0, 7);
  cache ??= { month, monthUsd: 0, day, dayUsd: 0, users: {}, kinds: {}, joined: 0 };
  if (cache.month !== month) { cache.month = month; cache.monthUsd = 0; cache.kinds = {}; }
  if (cache.day !== day) { cache.day = day; cache.dayUsd = 0; cache.users = {}; cache.joined = 0; }
  return cache;
}
function save() { mkdirSync(DATA_DIR, { recursive: true }); writeFileSync(FILE + ".tmp", JSON.stringify(cache, null, 1)); renameSync(FILE + ".tmp", FILE); }

/** A player-friendly reason to refuse a paid call, or null when there is money left. */
export function overBudget(userId: string): string | null {
  const u = now();
  if ((u.users[userId] ?? 0) >= lim("LIMIT_PLAYER_DAILY_USD")) return "You've used today's share of live answers. They come back tomorrow. Lessons and tap cards still work.";
  if (u.dayUsd >= lim("LIMIT_DAILY_USD") || u.monthUsd >= lim("LIMIT_MONTHLY_USD")) return "The keepers are resting: the game has used its live answers for now. Lessons and tap cards still work.";
  return null;
}
export function charge(userId: string, kind: "judge" | "tutor" | "journal" | "voice" | "listen", usd: number) {
  if (!(usd > 0)) return;
  const u = now(); u.dayUsd += usd; u.monthUsd += usd; u.users[userId] = (u.users[userId] ?? 0) + usd;
  const k = (u.kinds[kind] ??= { n: 0, usd: 0 }); k.n++; k.usd += usd; save();
}
/** New guests per day are capped too, so a leaked link can't dodge the per-player limit forever. */
export function mayJoin() { const u = now(); if (u.joined >= lim("LIMIT_NEW_PLAYERS_DAILY")) return false; u.joined++; save(); return true; }

type Tokens = { input_tokens: number; output_tokens: number; cache_creation_input_tokens?: number | null; cache_read_input_tokens?: number | null };
/** Claude Opus 5.5: $4 in, $20 out, $5 cache write, $0.20 cache read per million tokens. */
export const claudeUsd = (t: Tokens) => (t.input_tokens * 4 + t.output_tokens * 20 + (t.cache_creation_input_tokens ?? 0) * 5 + (t.cache_read_input_tokens ?? 0) * 0.2) / 1e6;
/** Deepgram list prices, rounded up: Aura-2 speech $0.03 per 1,000 characters; Nova-3 about $0.008 a minute. */
export const voiceUsd = (chars: number) => (chars * 0.03) / 1000;
export const listenUsd = (seconds: number) => (seconds / 60) * 0.008;
