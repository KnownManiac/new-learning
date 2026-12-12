import { getCourse, publicQuestion, story } from "@/lib/course";
import { withUser } from "@/lib/http";

export const GET = withUser(async () => {
  const c = getCourse();
  return Response.json({
    title: c.title, tagline: c.tagline, story,
    regions: c.regions.map((r) => ({ ...r, boss: { ...r.boss, questions: r.boss.questions.map(publicQuestion) } })),
    placement: c.placement.map(publicQuestion),
    concepts: c.concepts,
  });
});
