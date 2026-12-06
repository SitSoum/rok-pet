import { storage } from '@rokpet/clients/storage';
import { AppError } from '../shared/errors';
import { PHOTO_MAX_BYTES } from '../shared/rules';

// =========================
// UPLOAD ONE PHOTO
// =========================
// 1. check size and type  2. turn by the camera's rotation, shrink to 1600 px
// 3. save as WebP with no metadata (sharp drops EXIF, so no GPS ever leaves the phone, NFR-6)
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

export async function savePhoto(file: File): Promise<{ key: string }> {
  const webp = await preparePhoto(file);
  const key = `photos/${crypto.randomUUID()}.webp`;
  await (await storage()).put(key, webp, 'image/webp');
  return { key };
}

// Steps 1 and 2 alone: a photo search uses the same clean photo, but never saves it
export async function preparePhoto(file: File): Promise<Buffer> {
  if (file.size > PHOTO_MAX_BYTES) throw new AppError('photo_too_big', 413);
  if (!ALLOWED.includes(file.type)) throw new AppError('photo_type', 415);

  const sharp = (await import('sharp')).default;
  try {
    return await sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
  } catch {
    throw new AppError('photo_unreadable', 422);
  }
}
