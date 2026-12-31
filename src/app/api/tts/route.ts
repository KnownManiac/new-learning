import { z } from "zod";
import { VOICES } from "../../../../content/agents/voices";
import { charge, overBudget, voiceUsd } from "@/lib/budget";
import { CAST } from "@/lib/cast";
import { bad, withUser } from "@/lib/http";
import { secret } from "@/lib/secrets";

const B = z.object({ text: z.string().min(1).max(2000), speaker: z.enum(["quill", "pip", "lyra", "brom", "kestrel", "barnaby"]).default("quill"), keeper: z.enum(["nib", "bellows", "haggle", "tally", "plink", "mumble"]).optional() });

/** Streams Deepgram Aura-2 speech (mp3) for one sentence or short passage. */
export const POST = withUser(async (u, req) => {
  const p = B.safeParse(await req.json().catch(() => null));
  if (!p.success) return bad("bad body");
  const key = secret("DEEPGRAM_API_KEY");
  if (!key) return bad("voice is not configured", 503);
  const broke = overBudget(u.id); if (broke) return bad(broke, 429);
  const r = await fetch(`https://api.deepgram.com/v1/speak?model=${p.data.keeper ? VOICES[p.data.keeper].voice : CAST[p.data.speaker].voice}&encoding=mp3`, {
    method: "POST",
    headers: { Authorization: `Token ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ text: p.data.text }),
  });
  if (!r.ok || !r.body) return bad("voice failed", 502);
  charge(u.id, "voice", voiceUsd(p.data.text.length));
  return new Response(r.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
});
