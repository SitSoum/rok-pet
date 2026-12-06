import { matchStatusInput } from "@rokpet/core/claims/claim.rules";
import { markMatch } from "@rokpet/core/matching/match.service";
import { readJson, route } from "@/lib/route";

// POST /api/matches/:id { status: "checked" | "not_mine" }  (owner of the lost post only)
export const POST = route<{ id: string }>("user", async ({ req, params, viewer }) => {
  const { status } = await readJson(req, matchStatusInput);
  await markMatch(viewer!, params.id, status);
});
