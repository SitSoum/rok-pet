import { countNewAlerts } from "@rokpet/core/matching/match.service";
import { route } from "@/lib/route";

// GET /api/matches/count -> { count }  (0 when signed out, for the Alerts tab badge)
export const GET = route("public", async ({ viewer }) => ({ count: await countNewAlerts(viewer) }));
