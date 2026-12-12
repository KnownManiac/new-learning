import "server-only";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

/** Read a key from the environment, then from the OpenStudy .env (where the
 * Deepgram key lives). Read at request time only; never logged or returned. */
export function secret(name: string): string | undefined {
  if (process.env[name]) return process.env[name];
  const file = process.env.OPENSTUDY_ENV ?? path.join(homedir(), "Desktop/stealth/code/openstudy/.env");
  try {
    for (const line of readFileSync(file, "utf8").split("\n")) {
      const i = line.indexOf("=");
      if (i > 0 && line.slice(0, i).trim() === name) {
        const v = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
        if (v) return v;
      }
    }
  } catch {}
  return undefined;
}
