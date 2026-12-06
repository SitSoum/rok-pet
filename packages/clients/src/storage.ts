import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Photo storage. Cloudflare R2 when R2_BUCKET is set, else a local folder for development.
// Keys look like "photos/<uuid>.webp".

export interface PhotoStorage {
  put(key: string, bytes: Uint8Array, contentType: string): Promise<void>;
  get(key: string): Promise<Uint8Array | null>;
  url(key: string): string;
}

// =========================
// LOCAL FOLDER (development only)
// =========================
// Files go to <repo>/.data/files; the website serves them at /api/files/<key>.
const localDir = () => process.env.LOCAL_FILES_DIR ?? path.resolve(process.cwd(), '..', '..', '.data', 'files');

const local: PhotoStorage = {
  async put(key, bytes) {
    const file = path.join(localDir(), key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, bytes);
  },
  async get(key) {
    try {
      return new Uint8Array(await readFile(path.join(localDir(), key)));
    } catch {
      return null;
    }
  },
  url: (key) => `/api/files/${key}`,
};

// =========================
// PICK ONE
// =========================
let chosen: PhotoStorage | null = null;

export async function storage(): Promise<PhotoStorage> {
  if (chosen) return chosen;
  if (process.env.R2_BUCKET) {
    const { r2Storage } = await import('./r2');
    chosen = r2Storage();
  } else {
    if (process.env.NODE_ENV === 'production') throw new Error('R2_BUCKET is not set: production needs real photo storage');
    chosen = local;
  }
  return chosen;
}

// Same as storage().url(key) but sync, for building page data
export function photoUrl(key: string): string {
  const base = process.env.R2_PUBLIC_URL;
  return base ? `${base.replace(/\/$/, '')}/${key}` : local.url(key);
}
