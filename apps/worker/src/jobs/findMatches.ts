import { findMatchesFor } from '@rokpet/core/matching/match.service';

// Save new look-alikes and email the lost post owners
export async function findMatches(data: { postId: string }) {
  const n = await findMatchesFor(data.postId);
  if (n > 0) console.log(`[find-matches] ${data.postId}: ${n} new`);
}
