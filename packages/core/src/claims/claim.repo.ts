import { db, schema } from '@rokpet/db';
import { and, desc, eq, inArray, lt, sql } from 'drizzle-orm';

const { claims, matches, posts } = schema;

// =========================
// READ
// =========================
export async function findClaim(id: string) {
  const [row] = await db
    .select({
      claim: claims,
      lostPostId: matches.lostPostId,
      foundPostId: matches.foundPostId,
    })
    .from(claims)
    .innerJoin(matches, eq(matches.id, claims.matchId))
    .where(eq(claims.id, id))
    .limit(1);
  return row ?? null;
}

export async function lastClaimForMatch(matchId: string) {
  const [row] = await db.select().from(claims).where(eq(claims.matchId, matchId)).orderBy(desc(claims.createdAt)).limit(1);
  return row ?? null;
}

// For My posts: waiting claims on the finder's reports, and "yes" answers on the owner's posts
export async function waitingClaimsOnFound(foundPostIds: string[]) {
  if (foundPostIds.length === 0) return [];
  return db
    .select({ id: claims.id, foundPostId: matches.foundPostId })
    .from(claims)
    .innerJoin(matches, eq(matches.id, claims.matchId))
    .where(and(inArray(matches.foundPostId, foundPostIds), eq(claims.status, 'waiting')))
    .orderBy(desc(claims.createdAt));
}

export async function yesClaimsOnLost(lostPostIds: string[]) {
  if (lostPostIds.length === 0) return [];
  return db
    .select({ id: claims.id, lostPostId: matches.lostPostId })
    .from(claims)
    .innerJoin(matches, eq(matches.id, claims.matchId))
    .where(and(inArray(matches.lostPostId, lostPostIds), eq(claims.status, 'yes')))
    .orderBy(desc(claims.answeredAt));
}

// =========================
// WRITE
// =========================
type NewClaim = typeof claims.$inferInsert;

// The partial unique index lets only one claim per match wait: a second one is refused here
export async function insertClaim(values: NewClaim): Promise<string | null> {
  const [row] = await db.insert(claims).values(values).onConflictDoNothing().returning({ id: claims.id });
  return row?.id ?? null;
}

// Answer only while it still waits: two taps, or a tap after expiry, change nothing
export async function answerClaimRow(id: string, status: 'yes' | 'no'): Promise<boolean> {
  const rows = await db
    .update(claims)
    .set({ status, answeredAt: new Date() })
    .where(and(eq(claims.id, id), eq(claims.status, 'waiting'), sql`${claims.expiresAt} > now()`))
    .returning({ id: claims.id });
  return rows.length > 0;
}

// Both posts become "matched" once the finder says yes
export async function markPairMatched(lostPostId: string, foundPostId: string, matchId: string) {
  await db.transaction(async (tx) => {
    await tx
      .update(posts)
      .set({ status: 'matched' })
      .where(and(inArray(posts.id, [lostPostId, foundPostId]), eq(posts.status, 'live')));
    await tx.update(matches).set({ status: 'checked' }).where(eq(matches.id, matchId));
  });
}

// Claims nobody answered in time
export async function expireOldClaims() {
  return db
    .update(claims)
    .set({ status: 'expired' })
    .where(and(eq(claims.status, 'waiting'), lt(claims.expiresAt, new Date())))
    .returning({ id: claims.id, matchId: claims.matchId, ownerId: claims.ownerId });
}
