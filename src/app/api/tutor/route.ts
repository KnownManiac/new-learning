import { z } from "zod";
import { updateUser } from "@/lib/db";
import { XP } from "@/lib/game";
import { bad, withUser } from "@/lib/http";
import { Rewards } from "@/lib/rewards";
import { runTutor } from "@/lib/tutor";

const B = z.object({
  lessonId: z.string(), t: z.number().min(0), question: z.string().min(1).max(1200),
  frame: z.string().max(3_000_000).nullish(),
  grid: z.string().max(3_000_000).nullish(),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(4000) })).max(20).default([]),
});

/** Server-sent events: text deltas (Quill's spoken answer), UI tool calls, status, done. */
export const POST = withUser(async (u, req) => {
  const p = B.safeParse(await req.json().catch(() => null));
  if (!p.success) return bad("bad body");
  const enc = new TextEncoder();
  const body = new ReadableStream({
    async start(ctrl) {
      const send = (o: unknown) => ctrl.enqueue(enc.encode(`data: ${JSON.stringify(o)}\n\n`));
      let concepts: string[] = [];
      try {
        for await (const ev of runTutor(u, p.data, req.signal)) {
          if (ev.type === "done") concepts = ev.concepts;
          send(ev);
        }
        const rewards = await updateUser(u.id, (x) => {
          x.tutorLog.push({ lessonId: p.data.lessonId, t: p.data.t, question: p.data.question, concepts, at: new Date().toISOString() });
          const r = new Rewards(x);
          const today = new Date().toISOString().slice(0, 10);
          const asked = x.xpLog.filter((l) => l.reason === "tutor" && l.at.startsWith(today)).length;
          if (asked < 10) r.give(XP.tutorQuestion, "tutor");
          r.checkTotals();
          return r.done();
        });
        send({ type: "rewards", rewards });
      } catch (e) {
        console.error("[tutor]", e instanceof Error ? e.message : e);
        send({ type: "error", message: "Old Quill lost his train of thought. Try again?" });
      }
      ctrl.close();
    },
  });
  return new Response(body, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive" } });
});
