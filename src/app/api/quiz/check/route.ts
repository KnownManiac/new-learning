import { z } from "zod";
import { bad, withUser } from "@/lib/http";
import { questionSet } from "@/lib/quiz";

const B = z.object({ kind: z.enum(["quiz", "boss", "placement"]), scope: z.string(), qid: z.string(), choice: z.number().int() });

/** Instant feedback on one answer. Nothing is recorded until submit. */
export const POST = withUser(async (_u, req) => {
  const p = B.safeParse(await req.json().catch(() => null));
  if (!p.success) return bad("bad body");
  const q = questionSet(p.data.kind, p.data.scope)?.find((x) => x.id === p.data.qid);
  if (!q) return bad("no such question", 404);
  return Response.json({ correct: q.answer === p.data.choice, answer: q.answer, explain: q.explain, clip: q.clip ?? null, lessonId: q.lessonId ?? null, concept: q.concept });
});
