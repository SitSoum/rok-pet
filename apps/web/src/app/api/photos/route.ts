import { savePhoto } from "@rokpet/core/posts/photo.service";
import { AppError } from "@rokpet/core/shared/errors";
import { photoUrl } from "@rokpet/clients/storage";
import { route } from "@/lib/route";

// POST /api/photos  (one file in "photo") -> { key, url }
// Open to guests: a found report goes up before sign-in.
export const POST = route("public", async ({ req }) => {
  const form = await req.formData();
  const file = form.get("photo");
  if (!(file instanceof File)) throw new AppError("photo_required");
  const { key } = await savePhoto(file);
  return { key, url: photoUrl(key) };
});
