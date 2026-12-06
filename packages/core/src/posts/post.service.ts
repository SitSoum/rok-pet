import { queueEmail } from '../alerts/emails';
import { waitingClaimsOnFound, yesClaimsOnLost } from '../claims/claim.repo';
import { AppError, forbidden, notFound } from '../shared/errors';
import { enqueue, JOBS } from '../shared/queue';
import { appUrl, isStaff, type Viewer } from '../shared/viewer';
import { findByFinishToken, findPost, insertPost, listByOwner, listForMap, listPublic, updatePost } from './post.repo';
import type { FoundPostInput, ListFilters, LostPostInput } from './post.rules';
import { toCard, type PostDetail } from './post.view';
import { photoUrl } from '@rokpet/clients/storage';

// =========================
// CREATE A LOST POST
// =========================
// Only after Google sign-in and the phone check (FR-2). Goes live at once.
export async function createLostPost(viewer: Viewer, input: LostPostInput): Promise<string> {
  if (!viewer.phoneVerified) throw new AppError('phone_required', 403);

  const id = await insertPost(
    {
      kind: 'lost',
      ownerId: viewer.id,
      petType: input.petType,
      sex: input.sex,
      name: input.name,
      breed: input.breed,
      colours: input.colours,
      hasCollar: input.hasCollar ?? null,
      publicMarks: input.publicMarks,
      secretMark: input.secretMark,
      rewardUsd: input.rewardUsd ?? null,
      point: { x: input.lng, y: input.lat },
      placeText: input.placeText,
      landmarkId: input.landmarkId ?? null,
      fromGpsCollar: input.fromGpsCollar,
      seenAt: input.seenAt,
      finishedAt: new Date(),
    },
    input.photoKeys,
  );
  await enqueue(JOBS.embedPhotos, { postId: id });
  return id;
}

// =========================
// CREATE A FOUND REPORT
// =========================
// Goes up at once, even with no account (FR-7). A guest gets an email link to finish:
// sign in and pass the phone check. Until then it shows "Not checked yet".
export async function createFoundPost(viewer: Viewer | null, input: FoundPostInput, guestLocale: 'en' | 'km') {
  if (!viewer && !input.guestEmail) throw new AppError('email_required', 400);
  const finishToken = viewer ? null : crypto.randomUUID();

  const id = await insertPost(
    {
      kind: 'found',
      ownerId: viewer?.id ?? null,
      guestEmail: viewer ? null : input.guestEmail,
      guestLocale,
      finishToken,
      petType: input.petType,
      sex: input.sex,
      colours: input.colours,
      hasCollar: input.hasCollar ?? null,
      publicMarks: input.publicMarks,
      petNow: input.petNow,
      point: { x: input.lng, y: input.lat },
      placeText: input.placeText,
      landmarkId: input.landmarkId ?? null,
      fromGpsCollar: input.fromGpsCollar,
      seenAt: input.seenAt,
      finishedAt: viewer?.phoneVerified ? new Date() : null,
    },
    input.photoKeys,
  );

  await enqueue(JOBS.embedPhotos, { postId: id });
  if (finishToken && input.guestEmail) {
    await queueEmail({
      to: input.guestEmail,
      locale: guestLocale,
      template: 'finishReport',
      data: { link: appUrl(`/finish/${finishToken}`) },
    });
  }
  return { id, finishToken, needsPhone: !viewer?.phoneVerified };
}

// =========================
// FINISH A FOUND REPORT
// =========================
// From the email link: the report becomes the signed-in person's.
export async function claimGuestReport(viewer: Viewer, token: string): Promise<string> {
  const post = await findByFinishToken(token);
  if (!post) throw notFound('finish_link_used');
  await updatePost(post.id, {
    ownerId: viewer.id,
    finishToken: null,
    finishedAt: viewer.phoneVerified ? new Date() : null,
  });
  return post.id;
}

// After the phone check: every unfinished report of this person is checked now
export async function finishMyReports(viewer: Viewer): Promise<void> {
  if (!viewer.phoneVerified) throw new AppError('phone_required', 403);
  const mine = await listByOwner(viewer.id);
  for (const p of mine) {
    if (p.kind === 'found' && !p.finishedAt) await updatePost(p.id, { finishedAt: new Date() });
  }
}

// =========================
// READ
// =========================
// Hidden posts are seen only by their owner and staff.
export async function getPostDetail(id: string, viewer: Viewer | null): Promise<PostDetail> {
  const post = await findPost(id);
  if (!post) throw notFound();
  const isOwner = !!viewer && post.ownerId === viewer.id;
  if (post.hiddenAt && !isOwner && !isStaff(viewer)) throw notFound();

  return {
    ...toCard({ ...post, mainKey: post.photoKeys[0] ?? null, distanceM: null }),
    hasCollar: post.hasCollar,
    publicMarks: post.publicMarks,
    petNow: post.petNow,
    lat: post.point.y,
    lng: post.point.x,
    fromGpsCollar: post.fromGpsCollar,
    photos: post.photoKeys.map(photoUrl),
    isOwner,
    closedAt: post.closedAt?.toISOString() ?? null,
  };
}

// With what waits on each: owner claims on a found report, a finder's "yes" on a lost post
export async function getMyPosts(viewer: Viewer) {
  const rows = await listByOwner(viewer.id);
  const waiting = await waitingClaimsOnFound(rows.filter((r) => r.kind === 'found').map((r) => r.id));
  const yes = await yesClaimsOnLost(rows.filter((r) => r.kind === 'lost').map((r) => r.id));
  return rows.map((r) => {
    const mine = waiting.filter((c) => c.foundPostId === r.id);
    return {
      ...toCard(r),
      hidden: !!r.hiddenAt,
      claimsWaiting: mine.length,
      waitingClaimId: mine[0]?.id ?? null,
      yesClaimId: yes.find((c) => c.lostPostId === r.id)?.id ?? null,
    };
  });
}

// =========================
// CLOSE
// =========================
// "home": the pet is back. "closed": no longer looking. Both stop alerts and matching.
export async function closePost(viewer: Viewer, id: string, outcome: 'home' | 'closed'): Promise<void> {
  const post = await findPost(id);
  if (!post) throw notFound();
  if (post.ownerId !== viewer.id) throw forbidden();
  await updatePost(id, { status: outcome, closedAt: new Date() });
}

// =========================
// LISTS
// =========================
export async function searchPosts(filters: ListFilters) {
  const { rows, hasMore, total } = await listPublic(filters);
  return { posts: rows.map(toCard), hasMore, total };
}

export async function mapPins(centre: { lat: number; lng: number }) {
  const rows = await listForMap(centre);
  return rows.map((r) => ({ ...toCard(r), lat: Number(r.lat), lng: Number(r.lng) }));
}
