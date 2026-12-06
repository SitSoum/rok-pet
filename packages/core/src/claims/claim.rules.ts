import { z } from 'zod';
import { photoKey, text } from '../posts/post.rules';

// =========================
// CLAIM: "THIS IS MY PET"
// =========================
// The owner answers what only they would know (FR-14). The finder sees the answer, not the
// secret mark itself, and never a phone number until they say yes (FR-16).
export const claimInput = z.object({
  lostPostId: z.uuid(),
  foundPostId: z.uuid(),
  answerText: text(300).pipe(z.string().min(3, 'answer_required')),
  answerPhotoKey: photoKey.nullish(),
});
export type ClaimInput = z.infer<typeof claimInput>;

// =========================
// FINDER'S ANSWER
// =========================
export const claimAnswerInput = z.object({ yes: z.boolean() });

export const matchStatusInput = z.object({ status: z.enum(['checked', 'not_mine']) });
