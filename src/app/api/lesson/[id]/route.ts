import { getCourse, publicQuestion } from "@/lib/course";
import { requireUser } from "@/lib/auth";
import { regionStatuses } from "@/lib/progress";

export async function GET(_req: Request, ctx: RouteContext<"/api/lesson/[id]">) {
  try {
    const u = await requireUser();
    const { id } = await ctx.params;
    const c = getCourse();
    const l = c.lessons[id];
    if (!l) return Response.json({ error: "not found" }, { status: 404 });
    const region = c.regions.find((r) => r.lessonId === id)!;
    const status = regionStatuses(u)[region.id];
    const lp = u.lessons[id];
    return Response.json({
      lesson: { ...l, quiz: l.quiz.map(publicQuestion), cards: l.cards.map(({ id: cid, concept, clip }) => ({ id: cid, concept, clip })) },
      region: { id: region.id, name: region.name, order: region.order, intro: region.intro, topic: region.topic },
      status, progress: lp ?? null, locked: status === "locked",
      settings: u.settings, track: u.track ?? null,
    });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
