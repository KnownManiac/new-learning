import { allowed, startSession, verifyGoogle } from "@/lib/auth";

export async function POST(req: Request) {
  const { credential } = (await req.json().catch(() => ({}))) as { credential?: string };
  if (!credential) return Response.json({ error: "missing credential" }, { status: 400 });
  try {
    const p = await verifyGoogle(credential);
    if (!allowed(p.email)) return Response.json({ error: "This early build is invite-only." }, { status: 403 });
    await startSession(p);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Google sign-in could not be verified." }, { status: 401 });
  }
}
