import { mkdir, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

// Photo storage. A folder on this machine for now (also on the server: set LOCAL_FILES_DIR to a
// folder that is backed up). Cloudflare R2 takes over once R2_BUCKET is set.
// Keys look like "photos/<uuid>.webp".

export interface PhotoStorage {
  put(key: string, bytes: Uint8Array, contentType: string): Promise<void>;
  get(key: string): Promise<Uint8Array | null>;
  url(key: string): string;
}

// =========================
// LOCAL FOLDER
// =========================
// Files live outside the project folder, in <home>/rokpet-data/files unless LOCAL_FILES_DIR says
// otherwise. The website and the worker use the same folder; the website serves it at /api/files/<key>.
export const localFilesDir = () => process.env.LOCAL_FILES_DIR ?? path.join(os.homedir(), 'rokpet-data', 'files');

const local: PhotoStorage = {
  async put(key, bytes) {
    const file = path.join(localFilesDir(), key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, bytes);
  },
  async get(key) {
    try {
      return new Uint8Array(await readFile(path.join(localFilesDir(), key)));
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
    chosen = local;
  }
  return chosen;
}

// Same as storage().url(key) but sync, for building page data
export function photoUrl(key: string): string {
  const base = process.env.R2_PUBLIC_URL;
  return base ? `${base.replace(/\/$/, '')}/${key}` : local.url(key);
}
