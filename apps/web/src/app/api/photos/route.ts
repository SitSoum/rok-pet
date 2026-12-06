import { savePhoto } from "@rokpet/core/posts/photo.service";
import { photoUrl } from "@rokpet/clients/storage";
import { route } from "@/lib/route";
import { readPhotoUpload } from "@/lib/upload";

// POST /api/photos  (one file in "photo") -> { key, url }
// Open to guests: a found report goes up before sign-in.
export const POST = route("public", async ({ req }) => {
  const { key } = await savePhoto(await readPhotoUpload(req));
  return { key, url: photoUrl(key) };
});
