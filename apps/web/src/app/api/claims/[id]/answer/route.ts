import { claimAnswerInput } from "@rokpet/core/claims/claim.rules";
import { answerClaim } from "@rokpet/core/claims/claim.service";
import { readJson, route } from "@/lib/route";

// POST /api/claims/:id/answer { yes }  (the finder only; "yes" shares both numbers)
export const POST = route<{ id: string }>("user", async ({ req, params, viewer }) => {
  const { yes } = await readJson(req, claimAnswerInput);
  await answerClaim(viewer!, params.id, yes);
});
