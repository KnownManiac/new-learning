import { z } from "zod";
import { agentSnapshot, blankAgents } from "@/lib/agents";
import { updateUser } from "@/lib/db";
import { bad, withUser } from "@/lib/http";

export const GET = withUser(async (u) => Response.json(agentSnapshot(u)));

const B = z.object({ type: z.literal("prologue-seen") });
export const POST = withUser(async (u, req) => {
  if (!B.safeParse(await req.json().catch(() => null)).success) return bad("bad body");
  await updateUser(u.id, (x) => { (x.agents ??= blankAgents()).prologueSeen = true; });
  return Response.json({ ok: true });
});
