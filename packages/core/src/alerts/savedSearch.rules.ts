import { z } from 'zod';
import { listFilters } from '../posts/post.rules';
import { EMBEDDING_DIMENSIONS } from '../shared/rules';

// =========================
// SAVE A SEARCH (FR-19)
// =========================
// The list's filters (no sort or page), an email for visitors without an account,
// and for a photo search the photo's fingerprint (never the photo).
export const savedFilters = listFilters.pick({ kind: true, petType: true, sex: true, colour: true, withinKm: true, q: true, lat: true, lng: true }).partial();
export type SavedFilters = z.infer<typeof savedFilters>;

export const savedSearchInput = z.object({
  filters: savedFilters.default({}),
  email: z.email().optional(),
  fingerprint: z
    .object({
      vector: z.array(z.number()).length(EMBEDDING_DIMENSIONS),
      model: z.string().min(1).max(60),
    })
    .optional(),
});
export type SavedSearchInput = z.infer<typeof savedSearchInput>;

export const alertsOnInput = z.object({ alertsOn: z.boolean() });
