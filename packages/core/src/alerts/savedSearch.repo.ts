import { db, schema } from '@rokpet/db';
import { and, count, desc, eq, gt, sql } from 'drizzle-orm';
import { filterConditions } from '../posts/post.repo';
import { PHNOM_PENH } from '../shared/geo';
import { MATCH_SURE_SCORE } from '../shared/rules';
import type { SavedFilters } from './savedSearch.rules';

const { savedSearches, posts } = schema;

type NewSavedSearch = typeof savedSearches.$inferInsert;
export type SavedSearchRow = typeof savedSearches.$inferSelect;

// =========================
// WRITE
// =========================
export async function insertSavedSearch(values: NewSavedSearch): Promise<string> {
  const [row] = await db.insert(savedSearches).values(values).returning({ id: savedSearches.id });
  return row!.id;
}

export async function updateSavedSearch(id: string, values: Partial<NewSavedSearch>) {
  await db.update(savedSearches).set(values).where(eq(savedSearches.id, id));
}

export async function deleteSavedSearchRow(id: string) {
  await db.delete(savedSearches).where(eq(savedSearches.id, id));
}

// =========================
// READ
// =========================
export async function findSavedSearch(id: string) {
  const [row] = await db.select().from(savedSearches).where(eq(savedSearches.id, id)).limit(1);
  return row ?? null;
}

export async function findByStopToken(token: string) {
  const [row] = await db.select().from(savedSearches).where(eq(savedSearches.stopToken, token)).limit(1);
  return row ?? null;
}

export async function listForUser(userId: string) {
  return db.select().from(savedSearches).where(eq(savedSearches.userId, userId)).orderBy(desc(savedSearches.createdAt));
}

export async function countActiveForEmail(email: string): Promise<number> {
  const [row] = await db
    .select({ n: count() })
    .from(savedSearches)
    .where(and(eq(sql`lower(${savedSearches.email})`, email.toLowerCase()), eq(savedSearches.alertsOn, true), gt(savedSearches.activeUntil, new Date())));
  return row?.n ?? 0;
}

export async function listDue() {
  return db
    .select()
    .from(savedSearches)
    .where(and(eq(savedSearches.alertsOn, true), gt(savedSearches.activeUntil, new Date())));
}

// =========================
// NEW POSTS FOR ONE SEARCH
// =========================
// Public posts made since the last email that fit the filters, and for a photo search
// whose closest photo is alike enough (same fingerprint model). Newest first.
export async function newPostsFor(search: SavedSearchRow, since: Date) {
  const filters = search.filters as SavedFilters & { photoModel?: string };
  const centre = search.point ? { lat: search.point.y, lng: search.point.x } : PHNOM_PENH;
  const where = [...filterConditions({ ...filters, withinKm: search.point && search.radiusKm ? search.radiusKm : undefined }, centre), gt(posts.createdAt, since)];

  if (search.embedding && filters.photoModel) {
    const target = sql`${`[${search.embedding.join(',')}]`}::vector`;
    // plain table names: the builder can drop prefixes inside raw SQL (see post.repo mainPhotoKey)
    where.push(sql`exists (
      select 1 from photos ph
      join photo_embeddings pe on pe.photo_id = ph.id
      where ph.post_id = "posts"."id"
        and pe.model = ${filters.photoModel}
        and 1 - (pe.embedding <=> ${target}) >= ${MATCH_SURE_SCORE}
    )`);
  }
  return db.select({ id: posts.id }).from(posts).where(and(...where)).orderBy(desc(posts.createdAt)).limit(50);
}
