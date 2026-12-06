import { db, schema } from '@rokpet/db';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { containsPhoneNumber } from '../accounts/phone';
import { AppError, notFound } from '../shared/errors';
import type { Viewer } from '../shared/viewer';

// =========================
// REPORT A POST (FR-21)
// =========================
// Anyone can report. A signed-in person reports a post once (unique index); staff see the queue.
export const reportInput = z.object({
  reason: z.enum(schema.reportReason.enumValues),
  details: z
    .string()
    .trim()
    .max(300)
    .optional()
    .transform((v) => (v ? v : undefined))
    .refine((v) => !v || !containsPhoneNumber(v), { message: 'no_phone_in_text' }),
});
export type ReportInput = z.infer<typeof reportInput>;

export async function reportPost(viewer: Viewer | null, postId: string, input: ReportInput): Promise<void> {
  const [post] = await db.select({ id: schema.posts.id }).from(schema.posts).where(eq(schema.posts.id, postId)).limit(1);
  if (!post) throw notFound();

  if (viewer) {
    const [already] = await db
      .select({ id: schema.abuseReports.id })
      .from(schema.abuseReports)
      .where(and(eq(schema.abuseReports.postId, postId), eq(schema.abuseReports.reporterId, viewer.id)))
      .limit(1);
    if (already) throw new AppError('report_once', 409);
  }

  await db.insert(schema.abuseReports).values({ postId, reporterId: viewer?.id ?? null, reason: input.reason, details: input.details });
}
