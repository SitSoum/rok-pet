import { landmarkKind } from '@rokpet/db/schema';
import { z } from 'zod';

// Every staff action that changes something says why (FR-22, FR-25)
const reason = z.string().trim().min(3, 'reason_required').max(300);

export const hideInput = z.object({ reason });
export const restoreInput = z.object({ reason });
export const dismissInput = z.object({ reason: reason.optional() });
export const banInput = z.object({ reason });
export const unbanInput = z.object({ reason });

export const landmarkInput = z.object({
  nameEn: z.string().trim().min(2).max(80),
  nameKm: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((v) => (v ? v : null)),
  kind: z.enum(landmarkKind.enumValues),
  lat: z.number().min(10).max(14.7),
  lng: z.number().min(102.3).max(107.7),
});
export type LandmarkAdminInput = z.infer<typeof landmarkInput>;

export const adminPostFilters = z.object({
  q: z.string().trim().max(60).optional(),
  kind: z.enum(['lost', 'found']).optional(),
  state: z.enum(['live', 'matched', 'home', 'closed', 'hidden', 'unchecked']).optional(),
  page: z.coerce.number().int().min(1).max(500).default(1),
});
export type AdminPostFilters = z.infer<typeof adminPostFilters>;

// posts.hidden_reason of the posts a ban hid; unban brings back only these, not posts staff hid one by one
export const BANNED_OWNER_REASON = 'Owner banned';

// Names in the audit log (admin_actions.action)
export const ACTIONS = {
  hidePost: 'hide_post',
  restorePost: 'restore_post',
  dismissReports: 'dismiss_reports',
  banUser: 'ban_user',
  unbanUser: 'unban_user',
  showPhone: 'show_phone',
  saveLandmark: 'save_landmark',
} as const;
