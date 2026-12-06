import { expireClaims as expire } from '@rokpet/core/claims/claim.service';

// Every 15 minutes: claims the finder did not answer in time
export async function expireClaims() {
  const n = await expire();
  if (n > 0) console.log(`[expire-claims] ${n} expired`);
}
