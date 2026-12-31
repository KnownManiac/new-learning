import "server-only";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { UserRecord } from "./types";

/** A tiny JSON document store for the local proof of concept. Everything goes
 * through get/update so it can be swapped for Postgres or Cosmos later. */
/** Where progress and usage live. On a server, point DATA_DIR at a disk that survives restarts. */
export const DATA_DIR = process.env.DATA_DIR ?? path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "db.json");
type Shape = { users: Record<string, UserRecord> };
let cache: Shape | null = null;
let chain: Promise<unknown> = Promise.resolve();

function load(): Shape {
  if (cache) return cache;
  if (!existsSync(FILE)) {
    mkdirSync(path.dirname(FILE), { recursive: true });
    cache = { users: {} };
  } else cache = JSON.parse(readFileSync(FILE, "utf8")) as Shape;
  return cache;
}
function save() {
  const tmp = FILE + ".tmp";
  writeFileSync(tmp, JSON.stringify(cache, null, 1));
  renameSync(tmp, FILE);
}

export function getUser(id: string): UserRecord | undefined {
  return load().users[id];
}

/** Serialised read-modify-write of one user. */
export function updateUser<T>(id: string, fn: (u: UserRecord) => T): Promise<T> {
  const run = chain.then(() => {
    const db = load();
    const u = db.users[id];
    if (!u) throw new Error("no such user");
    const out = fn(u);
    save();
    return out;
  });
  chain = run.catch(() => {});
  return run;
}

export function upsertUser(id: string, init: () => UserRecord, patch?: (u: UserRecord) => void): Promise<UserRecord> {
  const run = chain.then(() => {
    const db = load();
    db.users[id] ??= init();
    patch?.(db.users[id]);
    save();
    return db.users[id];
  });
  chain = run.catch(() => {});
  return run;
}
