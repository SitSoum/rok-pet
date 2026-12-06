import { searchByPhoto } from "@rokpet/core/search/photoSearch.service";
import { route } from "@/lib/route";
import { readPhotoUpload } from "@/lib/upload";

// POST /api/search/photo  (one file in "photo") -> { results, fingerprint }
// The photo is fingerprinted and dropped, never saved.
export const POST = route("public", async ({ req }) => {
  return searchByPhoto(await readPhotoUpload(req));
});
