import { courseOf, isAgentLesson, statusesOf } from "@/lib/agents";
import { publicQuestion } from "@/lib/course";
import { requireUser } from "@/lib/auth";

export async function GET(_req: Request, ctx: RouteContext<"/api/lesson/[id]">) {
  try {
    const u = await requireUser();
    const { id } = await ctx.params;
    const c = courseOf(id);
    const l = c.lessons[id];
    if (!l) return Response.json({ error: "not found" }, { status: 404 });
    const region = c.regions.find((r) => r.lessonId === id)!;
    const status = statusesOf(u, c)[region.id];
    const lp = u.lessons[id];
    return Response.json({
      lesson: { ...l, quiz: l.quiz.map(publicQuestion), cards: l.cards.map(({ id: cid, concept, clip }) => ({ id: cid, concept, clip })) },
      region: { id: region.id, name: region.name, order: region.order, intro: region.intro, topic: region.topic },
      status, progress: lp ?? null, locked: status === "locked",
      world: isAgentLesson(id) ? "agents" : "ml",
      settings: u.settings, track: u.track ?? null,
    });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
