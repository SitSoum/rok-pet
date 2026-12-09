import { photoUrl } from '@rokpet/clients/storage';
import { db, schema } from '@rokpet/db';
import { and, eq, isNull } from 'drizzle-orm';
import { formatPhone, maskPhone } from '../accounts/phone';
import { toCard, type PostCard } from '../posts/post.view';
import { AppError, forbidden, notFound } from '../shared/errors';
import { isStaff, type Viewer } from '../shared/viewer';
import {
  adminFindPost,
  adminFindUser,
  adminListClaims,
  adminListLandmarks,
  adminListPosts,
  adminListUsers,
  adminPostsByIds,
  auditLog,
  overviewCounts,
  postIdsByOwner,
  reportQueue,
  reportsForPost,
} from './admin.repo';
import { ACTIONS, BANNED_OWNER_REASON, type AdminPostFilters, type LandmarkAdminInput } from './admin.rules';

const { posts, abuseReports, adminActions, user, session, landmarks } = schema;

// =========================
// WHO MAY DO WHAT
// =========================
// Staff and admins work the queue; only admins ban (FR-23). Checked here, on the server (NFR-5).
function requireStaff(viewer: Viewer | null): Viewer {
  if (!viewer || !isStaff(viewer)) throw forbidden();
  return viewer;
}
function requireAdmin(viewer: Viewer | null): Viewer {
  if (!viewer || viewer.role !== 'admin') throw forbidden('admin_only');
  return viewer;
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Action = (typeof ACTIONS)[keyof typeof ACTIONS];

// The change and its log row commit together, so the log can't miss one (NFR-8)
async function logged(staff: Viewer, action: Action, target: { type: 'post' | 'user' | 'landmark'; id: string }, reason: string | null, change: (tx: Tx) => Promise<void>) {
  await db.transaction(async (tx) => {
    await change(tx);
    await tx.insert(adminActions).values({ staffId: staff.id, action, targetType: target.type, targetId: target.id, reason });
  });
}

// =========================
// VIEWS
// =========================
export type StaffPostRow = PostCard & {
  hidden: boolean;
  hiddenReason: string | null;
  ownerId: string | null;
  ownerName: string | null;
  openReports: number;
};

type StaffRow = Awaited<ReturnType<typeof adminPostsByIds>>[number];
const toStaffRow = (r: StaffRow): StaffPostRow => ({
  ...toCard(r),
  hidden: !!r.hiddenAt,
  hiddenReason: r.hiddenReason,
  ownerId: r.ownerId,
  ownerName: r.ownerName,
  openReports: Number(r.openReports),
});

export async function getOverview(viewer: Viewer | null) {
  requireStaff(viewer);
  const counts = await overviewCounts();
  const queue = await getReportQueue(viewer, 'open');
  return { counts, queue: queue.slice(0, 5) };
}

export async function getReportQueue(viewer: Viewer | null, status: 'open' | 'dismissed' | 'acted') {
  requireStaff(viewer);
  const rows = await reportQueue(status);
  const byId = new Map((await adminPostsByIds(rows.map((r) => r.postId))).map((p) => [p.id, toStaffRow(p)]));
  return rows.flatMap((r) => {
    const post = byId.get(r.postId);
    return post ? [{ post, reports: Number(r.reports), reasons: r.reasons, latestAt: new Date(r.latestAt).toISOString() }] : [];
  });
}

export async function getAdminPosts(viewer: Viewer | null, f: AdminPostFilters) {
  requireStaff(viewer);
  const { rows, hasMore } = await adminListPosts(f);
  return { posts: rows.map(toStaffRow), hasMore };
}

export async function getAdminPost(viewer: Viewer | null, id: string) {
  requireStaff(viewer);
  const post = await adminFindPost(id);
  if (!post) throw notFound();
  const owner = post.ownerId ? await adminFindUser(post.ownerId) : null;
  return {
    post: {
      ...post,
      seenAt: post.seenAt.toISOString(),
      createdAt: post.createdAt.toISOString(),
      finishedAt: post.finishedAt?.toISOString() ?? null,
      hiddenAt: post.hiddenAt?.toISOString() ?? null,
      closedAt: post.closedAt?.toISOString() ?? null,
      photos: post.photoKeys.map(photoUrl),
    },
    owner: owner ? toStaffUser(owner) : null,
    reports: (await reportsForPost(id)).map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
    log: (await auditLog({ targetId: id, page: 1 })).rows.map(logRow),
  };
}

export type StaffUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  maskedPhone: string | null;
  banned: boolean;
  banReason: string | null;
  createdAt: string;
  posts: number;
};
const toStaffUser = (u: NonNullable<Awaited<ReturnType<typeof adminFindUser>>>): StaffUser => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role ?? 'user',
  maskedPhone: u.phone && u.phoneVerified ? maskPhone(u.phone) : null,
  banned: !!u.banned,
  banReason: u.banReason,
  createdAt: u.createdAt.toISOString(),
  posts: Number(u.posts),
});

export async function getAdminUsers(viewer: Viewer | null, q: string | undefined, page: number) {
  requireStaff(viewer);
  const { rows, hasMore } = await adminListUsers(q, page);
  return { users: rows.map(toStaffUser), hasMore };
}

export async function getAdminUser(viewer: Viewer | null, id: string) {
  requireStaff(viewer);
  const found = await adminFindUser(id);
  if (!found) throw notFound();
  const posts = (await adminPostsByIds(await postIdsByOwner(id))).map(toStaffRow).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return { user: toStaffUser(found), posts, log: (await auditLog({ targetId: id, page: 1 })).rows.map(logRow) };
}

export async function getAdminClaims(viewer: Viewer | null, status?: 'waiting' | 'yes' | 'no' | 'expired') {
  requireStaff(viewer);
  const rows = await adminListClaims(status);
  const cards = new Map((await adminPostsByIds([...new Set(rows.flatMap((r) => [r.lost_id, r.found_id]))])).map((p) => [p.id, toStaffRow(p)]));
  return rows.map((r) => ({
    id: r.id,
    status: r.status,
    createdAt: new Date(r.created_at).toISOString(),
    expiresAt: new Date(r.expires_at).toISOString(),
    answeredAt: r.answered_at ? new Date(r.answered_at).toISOString() : null,
    lost: cards.get(r.lost_id) ?? null,
    found: cards.get(r.found_id) ?? null,
    owner: { id: r.owner_id, name: r.owner_name },
    finder: r.finder_id ? { id: r.finder_id, name: r.finder_name ?? '' } : null,
  }));
}

const logRow = (r: Awaited<ReturnType<typeof auditLog>>['rows'][number]) => ({ ...r, createdAt: r.createdAt.toISOString() });

export async function getAuditLog(viewer: Viewer | null, page: number) {
  requireStaff(viewer);
  const { rows, hasMore } = await auditLog({ page });
  return { rows: rows.map(logRow), hasMore };
}

export async function getAdminLandmarks(viewer: Viewer | null, q?: string) {
  requireStaff(viewer);
  return adminListLandmarks(q);
}

// =========================
// ACTIONS: POSTS (FR-22)
// =========================
// Hiding also closes the open reports on that post as "acted"
export async function hidePost(viewer: Viewer | null, id: string, reason: string) {
  const staff = requireStaff(viewer);
  const post = await adminFindPost(id);
  if (!post) throw notFound();
  if (post.hiddenAt) throw new AppError('already_hidden', 409);
  await logged(staff, ACTIONS.hidePost, { type: 'post', id }, reason, async (tx) => {
    await tx.update(posts).set({ hiddenAt: new Date(), hiddenReason: reason }).where(eq(posts.id, id));
    await tx.update(abuseReports).set({ status: 'acted' }).where(and(eq(abuseReports.postId, id), eq(abuseReports.status, 'open')));
  });
}

export async function restorePost(viewer: Viewer | null, id: string, reason: string) {
  const staff = requireStaff(viewer);
  const post = await adminFindPost(id);
  if (!post) throw notFound();
  if (!post.hiddenAt) throw new AppError('not_hidden', 409);
  await logged(staff, ACTIONS.restorePost, { type: 'post', id }, reason, async (tx) => {
    await tx.update(posts).set({ hiddenAt: null, hiddenReason: null }).where(eq(posts.id, id));
  });
}

// "Nothing wrong here": the post stays, its open reports close
export async function dismissReports(viewer: Viewer | null, postId: string, reason?: string) {
  const staff = requireStaff(viewer);
  await logged(staff, ACTIONS.dismissReports, { type: 'post', id: postId }, reason ?? null, async (tx) => {
    await tx.update(abuseReports).set({ status: 'dismissed' }).where(and(eq(abuseReports.postId, postId), eq(abuseReports.status, 'open')));
  });
}

// =========================
// ACTIONS: USERS (FR-23, FR-24)
// =========================
// Bans a user (FR-23). A ban ends every session at once (sessions live in the database, NFR-5)
// and hides the posts still showing, so a scammer's posts go down with the ban.
// viewer: an admin; id: the user; reason: why, for the log. Returns nothing.
export async function banUser(viewer: Viewer | null, id: string, reason: string) {
  const admin = requireAdmin(viewer);
  if (id === admin.id) throw new AppError('cannot_ban_self');
  const target = await adminFindUser(id);
  if (!target) throw notFound();
  if (target.role === 'admin') throw new AppError('cannot_ban_admin');
  await logged(admin, ACTIONS.banUser, { type: 'user', id }, reason, async (tx) => {
    // 1. mark banned and end every session
    await tx.update(user).set({ banned: true, banReason: reason }).where(eq(user.id, id));
    await tx.delete(session).where(eq(session.userId, id));
    // 2. hide their posts that are still showing
    await tx
      .update(posts)
      .set({ hiddenAt: new Date(), hiddenReason: BANNED_OWNER_REASON })
      .where(and(eq(posts.ownerId, id), isNull(posts.hiddenAt)));
  });
}

// Lifts a ban (FR-23) and brings back the posts the ban hid. Posts staff hid on their own
// (another reason) stay hidden: they were hidden for what they said, not for who wrote them.
// viewer: an admin; id: the user; reason: why, for the log. Returns nothing.
export async function unbanUser(viewer: Viewer | null, id: string, reason: string) {
  const admin = requireAdmin(viewer);
  const target = await adminFindUser(id);
  if (!target) throw notFound();
  await logged(admin, ACTIONS.unbanUser, { type: 'user', id }, reason, async (tx) => {
    await tx.update(user).set({ banned: false, banReason: null, banExpires: null }).where(eq(user.id, id));
    await tx
      .update(posts)
      .set({ hiddenAt: null, hiddenReason: null })
      .where(and(eq(posts.ownerId, id), eq(posts.hiddenReason, BANNED_OWNER_REASON)));
  });
}

// The full number, once per press of "Show", and the press is logged first
export async function showPhone(viewer: Viewer | null, id: string): Promise<string> {
  const staff = requireStaff(viewer);
  const target = await adminFindUser(id);
  if (!target) throw notFound();
  if (!target.phone || !target.phoneVerified) throw new AppError('no_phone', 404);
  await logged(staff, ACTIONS.showPhone, { type: 'user', id }, null, async () => {});
  return formatPhone(target.phone);
}

// =========================
// ACTIONS: LANDMARKS (FR-26)
// =========================
export async function saveLandmarkAdmin(viewer: Viewer | null, input: LandmarkAdminInput, id?: string): Promise<string> {
  const staff = requireStaff(viewer);
  const values = { nameEn: input.nameEn, nameKm: input.nameKm, kind: input.kind, point: { x: input.lng, y: input.lat } };
  let savedId = id ?? '';
  await db.transaction(async (tx) => {
    if (id) {
      const rows = await tx.update(landmarks).set(values).where(eq(landmarks.id, id)).returning({ id: landmarks.id });
      if (rows.length === 0) throw notFound();
    } else {
      const [row] = await tx.insert(landmarks).values(values).returning({ id: landmarks.id });
      savedId = row!.id;
    }
    await tx.insert(adminActions).values({ staffId: staff.id, action: ACTIONS.saveLandmark, targetType: 'landmark', targetId: savedId, reason: input.nameEn });
  });
  return savedId;
}
