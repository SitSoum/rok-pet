import { claimInput } from "@rokpet/core/claims/claim.rules";
import { createClaim } from "@rokpet/core/claims/claim.service";
import { readJson, route } from "@/lib/route";

// POST /api/claims { lostPostId, foundPostId, answerText, answerPhotoKey? } -> { id }
export const POST = route("user", async ({ req, viewer }) => {
  const input = await readJson(req, claimInput);
  return { id: await createClaim(viewer!, input) };
});
