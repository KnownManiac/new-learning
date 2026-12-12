import { startSession } from "@/lib/auth";

/** Local-only sign-in for testing, enabled by ALLOW_DEV_LOGIN=1 outside production. */
export async function POST() {
  if (process.env.NODE_ENV === "production" || process.env.ALLOW_DEV_LOGIN !== "1") return new Response("not found", { status: 404 });
  await startSession({ sub: "dev-local", email: "dev@localhost", name: "Traveller (dev)" });
  return Response.json({ ok: true });
}
