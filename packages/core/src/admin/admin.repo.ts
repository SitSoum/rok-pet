import { db, schema } from '@rokpet/db';
import { and, asc, count, desc, eq, ilike, inArray, isNotNull, isNull, or, sql, type SQL } from 'drizzle-orm';
import { cardColumns } from '../posts/post.repo';
import type { AdminPostFilters } from './admin.rules';

const { posts, photos, abuseReports, adminActions, user, landmarks } = schema;
export const ADMIN_PAGE_SIZE = 30;

// Reads for the staff panel. Never selects the secret mark or the finish token (NFR-6).

// =========================
// OVERVIEW
// =========================
export async function overviewCounts() {
  const [row] = await db.execute<{
    open_reports: number;
    unchecked: number;
    hidden: number;
    live: number;
    waiting_claims: number;
    users: number;
    banned: number;
  }>(sql`
    select
      (select count(distinct post_id) from abuse_reports where status = 'open')::int as open_reports,
      (select count(*) from posts where kind = 'found' and finished_at is null and hidden_at is null and status in ('live','matched'))::int as unchecked,
      (select count(*) from posts where hidden_at is not null)::int as hidden,
      (select count(*) from posts where hidden_at is null and status in ('live','matched'))::int as live,
      (select count(*) from claims where status = 'waiting')::int as waiting_claims,
      (select count(*) from "user")::int as users,
      (select count(*) from "user" where banned)::int as banned
  `);
  return row!;
}

// =========================
// REPORTS QUEUE
// =========================
// One row per reported post: how many reports, which reasons, the newest first
export async function reportQueue(status: 'open' | 'dismissed' | 'acted') {
  return db
    .select({
      postId: abuseReports.postId,
      reports: count(),
      reasons: sql<string[]>`array_agg(distinct ${abuseReports.reason})`,
      latestAt: sql<Date>`max(${abuseReports.createdAt})`,
    })
    .from(abuseReports)
    .where(eq(abuseReports.status, status))
    .groupBy(abuseReports.postId)
    .orderBy(desc(count()), desc(sql`max(${abuseReports.createdAt})`))
    .limit(100);
}

export async function reportsForPost(postId: string) {
  return db
    .select({
      id: abuseReports.id,
      reason: abuseReports.reason,
      details: abuseReports.details,
      status: abuseReports.status,
      createdAt: abuseReports.createdAt,
      reporterName: user.name,
    })
    .from(abuseReports)
    .leftJoin(user, eq(user.id, abuseReports.reporterId))
    .where(eq(abuseReports.postId, postId))
    .orderBy(desc(abuseReports.createdAt));
}

// =========================
// POSTS
// =========================
const staffPostColumns = {
  ...cardColumns,
  hiddenAt: posts.hiddenAt,
  hiddenReason: posts.hiddenReason,
  ownerId: posts.ownerId,
  ownerName: user.name,
  openReports: sql<number>`(select count(*) from abuse_reports ar where ar.post_id = "posts"."id" and ar.status = 'open')::int`,
};

export async function adminListPosts(f: AdminPostFilters) {
  const where: (SQL | undefined)[] = [];
  if (f.kind) where.push(eq(posts.kind, f.kind));
  if (f.state === 'hidden') where.push(isNotNull(posts.hiddenAt));
  else if (f.state === 'unchecked') where.push(and(eq(posts.kind, 'found'), isNull(posts.finishedAt), isNull(posts.hiddenAt)));
  else if (f.state) where.push(and(eq(posts.status, f.state), isNull(posts.hiddenAt)));
  if (f.q) {
    const like = `%${f.q.replace(/[%_]/g, '')}%`;
    where.push(or(ilike(posts.name, like), ilike(posts.breed, like), ilike(posts.placeText, like), ilike(user.name, like), ilike(user.email, like)));
  }
  const rows = await db
    .select(staffPostColumns)
    .from(posts)
    .leftJoin(user, eq(user.id, posts.ownerId))
    .where(and(...where))
    .orderBy(desc(posts.createdAt))
    .limit(ADMIN_PAGE_SIZE + 1)
    .offset((f.page - 1) * ADMIN_PAGE_SIZE);
  return { rows: rows.slice(0, ADMIN_PAGE_SIZE), hasMore: rows.length > ADMIN_PAGE_SIZE };
}

export async function adminPostsByIds(ids: string[]) {
  if (ids.length === 0) return [];
  return db.select(staffPostColumns).from(posts).leftJoin(user, eq(user.id, posts.ownerId)).where(inArray(posts.id, ids));
}

// Everything staff may see about one post: no secret mark, no finish token
export async function adminFindPost(id: string) {
  const [row] = await db
    .select({
      id: posts.id,
      kind: posts.kind,
      status: posts.status,
      petType: posts.petType,
      sex: posts.sex,
      name: posts.name,
      breed: posts.breed,
      colours: posts.colours,
      hasCollar: posts.hasCollar,
      publicMarks: posts.publicMarks,
      petNow: posts.petNow,
      rewardUsd: posts.rewardUsd,
      placeText: posts.placeText,
      lat: sql<number>`ST_Y(${posts.point})`,
      lng: sql<number>`ST_X(${posts.point})`,
      seenAt: posts.seenAt,
      createdAt: posts.createdAt,
      finishedAt: posts.finishedAt,
      hiddenAt: posts.hiddenAt,
      hiddenReason: posts.hiddenReason,
      closedAt: posts.closedAt,
      ownerId: posts.ownerId,
      guestEmail: posts.guestEmail,
    })
    .from(posts)
    .where(eq(posts.id, id))
    .limit(1);
  if (!row) return null;
  const pics = await db.select({ key: photos.storageKey }).from(photos).where(eq(photos.postId, id)).orderBy(desc(photos.isMain), asc(photos.position));
  return { ...row, photoKeys: pics.map((p) => p.key) };
}

// =========================
// USERS
// =========================
const userColumns = {
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phoneNumber,
  phoneVerified: user.phoneNumberVerified,
  banned: user.banned,
  banReason: user.banReason,
  createdAt: user.createdAt,
  posts: sql<number>`(select count(*) from posts p where p.owner_id = "user"."id")::int`,
};

export async function adminListUsers(q: string | undefined, page: number) {
  const like = q ? `%${q.replace(/[%_]/g, '')}%` : null;
  const rows = await db
    .select(userColumns)
    .from(user)
    .where(like ? or(ilike(user.name, like), ilike(user.email, like), ilike(user.phoneNumber, like)) : undefined)
    .orderBy(desc(user.createdAt))
    .limit(ADMIN_PAGE_SIZE + 1)
    .offset((page - 1) * ADMIN_PAGE_SIZE);
  return { rows: rows.slice(0, ADMIN_PAGE_SIZE), hasMore: rows.length > ADMIN_PAGE_SIZE };
}

export async function adminFindUser(id: string) {
  const [row] = await db.select(userColumns).from(user).where(eq(user.id, id)).limit(1);
  return row ?? null;
}

export async function postIdsByOwner(ownerId: string) {
  const rows = await db.select({ id: posts.id }).from(posts).where(eq(posts.ownerId, ownerId)).orderBy(desc(posts.createdAt)).limit(50);
  return rows.map((r) => r.id);
}

// =========================
// CLAIMS
// =========================
// Who claimed what and where it stands. The owner's answer is left out: it may repeat the secret mark.
export async function adminListClaims(status: 'waiting' | 'yes' | 'no' | 'expired' | undefined) {
  return db.execute<{
    id: string;
    status: string;
    created_at: Date;
    expires_at: Date;
    answered_at: Date | null;
    lost_id: string;
    found_id: string;
    owner_id: string;
    owner_name: string;
    finder_id: string | null;
    finder_name: string | null;
  }>(sql`
    select c.id, c.status, c.created_at, c.expires_at, c.answered_at,
           m.lost_post_id as lost_id, m.found_post_id as found_id,
           o.id as owner_id, o.name as owner_name,
           fu.id as finder_id, fu.name as finder_name
    from claims c
    join matches m on m.id = c.match_id
    join "user" o on o.id = c.owner_id
    join posts f on f.id = m.found_post_id
    left join "user" fu on fu.id = f.owner_id
    ${status ? sql`where c.status = ${status}` : sql``}
    order by c.created_at desc
    limit 200
  `);
}

// =========================
// AUDIT LOG
// =========================
export async function auditLog(filter: { targetId?: string; page: number }) {
  const rows = await db
    .select({
      id: adminActions.id,
      action: adminActions.action,
      targetType: adminActions.targetType,
      targetId: adminActions.targetId,
      reason: adminActions.reason,
      createdAt: adminActions.createdAt,
      staffId: adminActions.staffId,
      staffName: user.name,
    })
    .from(adminActions)
    .innerJoin(user, eq(user.id, adminActions.staffId))
    .where(filter.targetId ? eq(adminActions.targetId, filter.targetId) : undefined)
    .orderBy(desc(adminActions.createdAt))
    .limit(ADMIN_PAGE_SIZE * 2 + 1)
    .offset((filter.page - 1) * ADMIN_PAGE_SIZE * 2);
  return { rows: rows.slice(0, ADMIN_PAGE_SIZE * 2), hasMore: rows.length > ADMIN_PAGE_SIZE * 2 };
}

// =========================
// LANDMARKS
// =========================
export async function adminListLandmarks(q: string | undefined) {
  const like = q ? `%${q.replace(/[%_]/g, '')}%` : null;
  return db
    .select({
      id: landmarks.id,
      nameEn: landmarks.nameEn,
      nameKm: landmarks.nameKm,
      kind: landmarks.kind,
      lat: sql<number>`ST_Y(${landmarks.point})`,
      lng: sql<number>`ST_X(${landmarks.point})`,
      fromOsm: sql<boolean>`${landmarks.osmId} is not null`,
    })
    .from(landmarks)
    .where(like ? or(ilike(landmarks.nameEn, like), ilike(landmarks.nameKm, like)) : undefined)
    .orderBy(asc(landmarks.nameEn))
    .limit(100);
}

