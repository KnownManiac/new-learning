import { z } from "zod";
import { updateUser } from "@/lib/db";
import { bad, withUser } from "@/lib/http";

const S = z.object({ classmates: z.boolean(), voices: z.boolean(), focusMode: z.boolean(), sfx: z.boolean(), music: z.boolean() }).partial();
export const PATCH = withUser(async (u, req) => {
  const p = S.safeParse(await req.json().catch(() => null));
  if (!p.success) return bad("bad settings");
  const settings = await updateUser(u.id, (x) => Object.assign(x.settings, p.data));
  return Response.json({ settings });
});
