import type { PhotoStorage } from './storage';

// Cloudflare R2 (filled in once the R2 keys are ready)
export function r2Storage(): PhotoStorage {
  throw new Error('R2 storage is not set up yet');
}
