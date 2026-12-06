import { PHOTO_MAX_BYTES } from "@rokpet/core/shared/rules";
import { AppError } from "@rokpet/core/shared/errors";

// =========================
// READ ONE UPLOADED PHOTO
// =========================
// Stops a body over the photo limit while it is still coming in, so a huge or endless upload
// never fills the server's memory. Then reads the one file in the "photo" field.
const LIMIT = PHOTO_MAX_BYTES + 64 * 1024; // the photo plus the form's own few lines

export async function readPhotoUpload(req: Request): Promise<File> {
  if (!req.headers.get("content-type")?.startsWith("multipart/form-data")) throw new AppError("photo_required");
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > LIMIT) throw new AppError("photo_too_big", 413);
  if (!req.body) throw new AppError("photo_required");

  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = req.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > LIMIT) {
      await reader.cancel();
      throw new AppError("photo_too_big", 413);
    }
    chunks.push(value);
  }

  const form = await new Response(Buffer.concat(chunks), { headers: { "content-type": req.headers.get("content-type")! } })
    .formData()
    .catch(() => null);
  const file = form?.get("photo");
  if (!(file instanceof File)) throw new AppError("photo_required");
  return file;
}
