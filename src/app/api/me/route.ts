import { withUser } from "@/lib/http";
import { snapshot } from "@/lib/progress";
export const GET = withUser(async (u) => Response.json(snapshot(u)));
