import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { startSession } from "@/lib/auth";
import { mayJoin } from "@/lib/budget";
import { bad } from "@/lib/http";

const B = z.object({ code: z.string().min(1).max(200), name: z.string().trim().min(1).max(40) });
const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

/** Join with the share link. Off unless INVITE_CODE is set. Progress is tied to this browser's cookie. */
export async function POST(req: Request) {
  const code = process.env.INVITE_CODE; if (!code) return bad("not found", 404);
  const p = B.safeParse(await req.json().catch(() => null)); if (!p.success) return bad("Add a name to play.");
  if (!same(p.data.code, code)) return bad("That invite link isn't right. Ask for a new one.", 403);
  if (!mayJoin()) return bad("A lot of people joined today. Try again tomorrow.", 429);
  const id = randomUUID();
  await startSession({ sub: `guest-${id}`, email: `guest-${id}@guest.invalid`, name: p.data.name });
  return Response.json({ ok: true });
}
