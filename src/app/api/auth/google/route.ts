import { allowed, startSession, verifyGoogle } from "@/lib/auth";
import { mayJoin } from "@/lib/budget";
import { getUser } from "@/lib/db";

export async function POST(req: Request) {
  const { credential } = (await req.json().catch(() => ({}))) as { credential?: string };
  if (!credential) return Response.json({ error: "missing credential" }, { status: 400 });
  let p;
  try { p = await verifyGoogle(credential); }
  catch (e) {
    console.error("[auth] google", e instanceof Error ? e.message : e);
    return Response.json({ error: "Google sign-in could not be verified." }, { status: 401 });
  }
  if (!allowed(p.email)) return Response.json({ error: "This early build is invite-only." }, { status: 403 });
  try {
    if (!getUser("g_" + p.sub) && !mayJoin()) return Response.json({ error: "A lot of people joined today. Try again tomorrow." }, { status: 429 });
    await startSession(p);
    return Response.json({ ok: true });
  } catch (e) {
    // Google was fine; the server wasn't (for example, no SESSION_SECRET yet).
    console.error("[auth] session", e instanceof Error ? e.message : e);
    return Response.json({ error: "The game isn't quite ready. Wait a minute and try again." }, { status: 503 });
  }
}
