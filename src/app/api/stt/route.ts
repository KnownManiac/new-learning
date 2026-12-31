import { charge, listenUsd, overBudget } from "@/lib/budget";
import { bad, withUser } from "@/lib/http";
import { secret } from "@/lib/secrets";

/** Transcribes a short recorded question (webm/ogg/mp4 audio) with Deepgram Nova-3. */
export const POST = withUser(async (u, req) => {
  const key = secret("DEEPGRAM_API_KEY");
  if (!key) return bad("voice is not configured", 503);
  const broke = overBudget(u.id); if (broke) return bad(broke, 429);
  const type = req.headers.get("content-type") ?? "audio/webm";
  const audio = await req.arrayBuffer();
  if (audio.byteLength < 500) return bad("no audio");
  if (audio.byteLength > 8_000_000) return bad("too long");
  const r = await fetch("https://api.deepgram.com/v1/listen?model=nova-3&smart_format=true&punctuate=true&keyterm=softmax&keyterm=embedding&keyterm=backprop&keyterm=RLHF", {
    method: "POST", headers: { Authorization: `Token ${key}`, "Content-Type": type }, body: audio,
  });
  if (!r.ok) return bad("transcription failed", 502);
  const j = (await r.json()) as { metadata?: { duration?: number }; results?: { channels?: { alternatives?: { transcript?: string }[] }[] } };
  charge(u.id, "listen", listenUsd(j.metadata?.duration ?? 60));
  return Response.json({ text: j.results?.channels?.[0]?.alternatives?.[0]?.transcript ?? "" });
});
