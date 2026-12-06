import { storage } from '@rokpet/clients/storage';
import { AppError } from '../shared/errors';
import { PHOTO_MAX_BYTES } from '../shared/rules';

// =========================
// UPLOAD ONE PHOTO
// =========================
// Only real photos get in, and what we keep is always a fresh picture we drew ourselves:
// 1. size: at most 8 MB (the API also stops a bigger body before reading it)
// 2. type from the file's own first bytes, never from its name or the browser's word:
//    JPEG, PNG, WebP or HEIC only. A ZIP, PDF, SVG, HTML or program renamed to .jpg is refused.
// 3. pixel bomb: the header is read first; more than 40 million pixels (or a side over 12 000 px)
//    is refused before anything is decoded, and decoding stops after 10 seconds
// 4. redraw: decode the pixels, turn by the camera's rotation, shrink to 1600 px, save as a new
//    WebP. Anything hidden in the original file (EXIF with GPS, a ZIP or script stuck on the end,
//    data hidden in the pixels' lowest bits) does not survive: only the picture is kept (NFR-6).
export const MAX_PIXELS = 40_000_000;
const MAX_SIDE = 12_000;

export type ImageKind = 'jpeg' | 'png' | 'webp' | 'heif';

export async function savePhoto(file: File): Promise<{ key: string }> {
  const webp = await preparePhoto(file);
  const key = `photos/${crypto.randomUUID()}.webp`;
  await (await storage()).put(key, webp, 'image/webp');
  return { key };
}

// Steps 1 to 4: a photo search uses the same clean photo, but never saves it
export async function preparePhoto(file: File): Promise<Buffer> {
  if (file.size > PHOTO_MAX_BYTES) throw new AppError('photo_too_big', 413);
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length > PHOTO_MAX_BYTES) throw new AppError('photo_too_big', 413);
  if (!sniffImage(bytes)) throw new AppError('photo_type', 415);

  const sharp = (await import('sharp')).default;
  // only the first frame of an animated or many-page file; stop on a broken file
  const open = () => sharp(bytes, { limitInputPixels: MAX_PIXELS, pages: 1, failOn: 'error', sequentialRead: true });

  let meta: { width?: number; height?: number };
  try {
    meta = await open().metadata();
  } catch {
    throw new AppError('photo_unreadable', 422);
  }
  const { width = 0, height = 0 } = meta;
  if (!width || !height) throw new AppError('photo_unreadable', 422);
  if (width > MAX_SIDE || height > MAX_SIDE || width * height > MAX_PIXELS) throw new AppError('photo_too_big', 413);

  try {
    return await open()
      .timeout({ seconds: 10 })
      .rotate()
      .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
  } catch {
    throw new AppError('photo_unreadable', 422);
  }
}

// =========================
// WHAT THE FILE REALLY IS
// =========================
// From its first bytes ("magic numbers"). Returns null for anything that is not one of our four.
export function sniffImage(b: Uint8Array): ImageKind | null {
  const at = (i: number, ...v: number[]) => v.every((x, j) => b[i + j] === x);
  const text = (i: number, s: string) => at(i, ...[...s].map((c) => c.charCodeAt(0)));
  if (b.length < 12) return null;
  if (at(0, 0xff, 0xd8, 0xff)) return 'jpeg';
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'png';
  if (text(0, 'RIFF') && text(8, 'WEBP')) return 'webp';
  // HEIC/HEIF from iPhones: "ftyp" then a still-image brand
  if (text(4, 'ftyp') && ['heic', 'heix', 'heif', 'mif1', 'msf1', 'hevc'].some((brand) => text(8, brand))) return 'heif';
  return null;
}
