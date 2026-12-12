import "server-only";
import { requireUser } from "./auth";
import type { UserRecord } from "./types";

/** Wrap a route: signed-in user required, thrown Responses pass through, other errors become 500s. */
export function withUser(fn: (u: UserRecord, req: Request) => Promise<Response>) {
  return async (req: Request) => {
    try {
      const u = await requireUser();
      return await fn(u, req);
    } catch (e) {
      if (e instanceof Response) return e;
      console.error("[api]", e instanceof Error ? e.message : e);
      return Response.json({ error: "server error" }, { status: 500 });
    }
  };
}

export const bad = (msg: string, status = 400) => Response.json({ error: msg }, { status });
