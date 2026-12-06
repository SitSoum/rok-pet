import { db, schema } from '@rokpet/db';
import { and, asc, desc, eq, gt, ilike, inArray, isNull, or, sql, type SQL } from 'drizzle-orm';
import { PHNOM_PENH } from '../shared/geo';
import { UNFINISHED_REPORT_HIDE_HOURS } from '../shared/rules';
import type { ListFilters } from './post.rules';

const { posts, photos } = schema;
const PAGE_SIZE = 20;

// =========================
// SHARED PIECES
// =========================
// written with plain table names: inside a select list the query builder drops the
// table prefix, and "post_id = id" would then compare two columns of photos
const mainPhotoKey = sql<string | null>`(
  select ph.storage_key from photos ph
  where ph.post_id = "posts"."id"
  order by ph.is_main desc, ph.position asc limit 1
)`;

const geog = (lat: number, lng: number) => sql`ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography`;

export const cardColumns = {
  id: posts.id,
  kind: posts.kind,
  status: posts.status,
  petType: posts.petType,
  sex: posts.sex,
  name: posts.name,
  breed: posts.breed,
  colours: posts.colours,
  placeText: posts.placeText,
  seenAt: posts.seenAt,
  createdAt: posts.createdAt,
  rewardUsd: posts.rewardUsd,
  finishedAt: posts.finishedAt,
  mainKey: mainPhotoKey,
};

// Shown to the public: not hidden, still open, and a found report either checked
// or younger than 48 hours ("Not checked yet" until then)
export const isPublic = () =>
  and(
    isNull(posts.hiddenAt),
    inArray(posts.status, ['live', 'matched']),
    or(
      sql`${posts.finishedAt} is not null`,
      gt(posts.createdAt, sql`now() - make_interval(hours => ${UNFINISHED_REPORT_HIDE_HOURS})`),
    ),
  );

// =========================
// LIST
// =========================
// Public posts that fit a search's filters (the list, and saved-search alerts)
export function filterConditions(f: Partial<ListFilters>, centre: { lat: number; lng: number }): (SQL | undefined)[] {
  const where: (SQL | undefined)[] = [isPublic()];
  if (f.kind) where.push(eq(posts.kind, f.kind));
  if (f.petType) where.push(eq(posts.petType, f.petType));
  if (f.sex) where.push(eq(posts.sex, f.sex));
  if (f.colour) where.push(sql`${f.colour} = any(${posts.colours})`);
  if (f.withinKm) where.push(sql`ST_DWithin(${posts.point}::geography, ${geog(centre.lat, centre.lng)}, ${f.withinKm * 1000})`);
  if (f.since) {
    const days = { today: 1, week: 7, month: 30 }[f.since];
    where.push(gt(posts.seenAt, sql`now() - make_interval(days => ${days})`));
  }
  if (f.q) {
    const like = `%${f.q.replace(/[%_]/g, '')}%`;
    where.push(or(ilike(posts.name, like), ilike(posts.breed, like), ilike(posts.placeText, like), ilike(posts.publicMarks, like)));
  }
  return where;
}

export async function listPublic(f: ListFilters) {
  const centre = f.lat != null && f.lng != null ? { lat: f.lat, lng: f.lng } : PHNOM_PENH;
  const distance = sql<number>`ST_Distance(${posts.point}::geography, ${geog(centre.lat, centre.lng)})`;

  const where = filterConditions(f, centre);
  const rows = await db
    .select({ ...cardColumns, distanceM: distance })
    .from(posts)
    .where(and(...where))
    .orderBy(f.sort === 'newest' ? desc(posts.createdAt) : asc(distance))
    .limit(PAGE_SIZE + 1)
    .offset((f.page - 1) * PAGE_SIZE);

  const [count] = await db.select({ total: sql<number>`count(*)::int` }).from(posts).where(and(...where));
  return { rows: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE, total: count?.total ?? 0 };
}

// Pins for the map: everything public within 10 km of the centre
export async function listForMap(centre: { lat: number; lng: number }) {
  return db
    .select({
      ...cardColumns,
      lat: sql<number>`ST_Y(${posts.point})`,
      lng: sql<number>`ST_X(${posts.point})`,
      distanceM: sql<number>`ST_Distance(${posts.point}::geography, ${geog(centre.lat, centre.lng)})`,
    })
    .from(posts)
    .where(and(isPublic(), sql`ST_DWithin(${posts.point}::geography, ${geog(centre.lat, centre.lng)}, 10000)`))
    .limit(300);
}

export async function listByOwner(ownerId: string) {
  return db
    .select({ ...cardColumns, hiddenAt: posts.hiddenAt })
    .from(posts)
    .where(eq(posts.ownerId, ownerId))
    .orderBy(desc(posts.createdAt));
}

// Cards for a set of ids (alerts, claims), in no set order
export async function listCardsByIds(ids: string[]) {
  if (ids.length === 0) return [];
  return db.select(cardColumns).from(posts).where(inArray(posts.id, ids));
}

// =========================
// ONE POST
// =========================
export async function findPost(id: string) {
  const [row] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  if (!row) return null;
  const pics = await db
    .select({ key: photos.storageKey })
    .from(photos)
    .where(eq(photos.postId, id))
    .orderBy(desc(photos.isMain), asc(photos.position));
  return { ...row, photoKeys: pics.map((p) => p.key) };
}

// =========================
// WRITE
// =========================
type NewPost = typeof posts.$inferInsert;

export async function insertPost(values: NewPost, photoKeys: string[]) {
  return db.transaction(async (tx) => {
    const [post] = await tx.insert(posts).values(values).returning({ id: posts.id });
    await tx.insert(photos).values(
      photoKeys.map((key, i) => ({ postId: post!.id, storageKey: key, position: i + 1, isMain: i === 0 })),
    );
    return post!.id;
  });
}

export async function updatePost(id: string, values: Partial<NewPost>) {
  await db.update(posts).set(values).where(eq(posts.id, id));
}

export async function findByFinishToken(token: string) {
  const [row] = await db.select().from(posts).where(eq(posts.finishToken, token)).limit(1);
  return row ?? null;
}
