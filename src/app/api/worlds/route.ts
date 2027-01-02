import { withUser } from "@/lib/http";
import { worldProgress } from "@/lib/worlds";

export const GET = withUser(async (u) => Response.json({ worlds: worldProgress(u), settings: u.settings }));
