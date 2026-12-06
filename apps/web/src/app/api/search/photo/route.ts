import { searchByPhoto } from "@rokpet/core/search/photoSearch.service";
import { AppError } from "@rokpet/core/shared/errors";
import { route } from "@/lib/route";

// POST /api/search/photo  (one file in "photo") -> { results, fingerprint }
// The photo is fingerprinted and dropped, never saved.
export const POST = route("public", async ({ req }) => {
  const file = (await req.formData()).get("photo");
  if (!(file instanceof File)) throw new AppError("photo_required");
  return searchByPhoto(file);
});
