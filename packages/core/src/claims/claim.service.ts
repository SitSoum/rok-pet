import { photoUrl } from '@rokpet/clients/storage';
import { findContact } from '../accounts/user.repo';
import { formatPhone } from '../accounts/phone';
import { petNameFor, queueEmail, type Locale } from '../alerts/emails';
import { ensureMatch, findMatch, findMatchByPair } from '../matching/match.repo';
import { findPost, listByOwner, listCardsByIds, updatePost } from '../posts/post.repo';
import { toCard, type PostCard } from '../posts/post.view';
import { AppError, forbidden, notFound } from '../shared/errors';
import { CLAIM_ANSWER_DAYS } from '../shared/rules';
import { appUrl, type Viewer } from '../shared/viewer';
import { answerClaimRow, expireOldClaims, findClaim, insertClaim, lastClaimForMatch, markPairMatched } from './claim.repo';
import type { ClaimInput } from './claim.rules';

type ClaimStatus = 'waiting' | 'yes' | 'no' | 'expired';
type Person = { name: string; phone: string; phoneText: string };

const isOpen = (p: { status: string; hiddenAt: Date | null }) => !p.hiddenAt && (p.status === 'live' || p.status === 'matched');

// Phone numbers leave the server only after a "yes" (FR-16)
const person = (c: { name: string; phone: string | null } | null): Person | null =>
  c?.phone ? { name: c.name, phone: c.phone, phoneText: formatPhone(c.phone) } : null;

// =========================
// SEND A CLAIM (OWNER)
// =========================
export async function createClaim(viewer: Viewer, input: ClaimInput): Promise<string> {
  // 1. the owner's number is what the finder gets on "yes"
  if (!viewer.phoneVerified) throw new AppError('phone_required', 403);

  // 2. only the owner of an open lost post, about an open found report
  const lost = await findPost(input.lostPostId);
  const found = await findPost(input.foundPostId);
  if (!lost || !found || lost.kind !== 'lost' || found.kind !== 'found') throw notFound();
  if (lost.ownerId !== viewer.id) throw forbidden('claim_not_yours');
  if (found.ownerId === viewer.id) throw forbidden('claim_not_yours');
  if (!isOpen(lost) || !isOpen(found)) throw new AppError('post_closed');

  // 3. one waiting claim per pair, and no second try after the finder said no
  const match = await ensureMatch(lost.id, found.id);
  const last = await lastClaimForMatch(match.id);
  if (last?.status === 'waiting') throw new AppError('claim_waiting', 409);
  if (last?.status === 'no' || last?.status === 'yes') throw new AppError('claim_closed', 409);

  const id = await insertClaim({
    matchId: match.id,
    ownerId: viewer.id,
    answerText: input.answerText,
    answerPhotoKey: input.answerPhotoKey ?? null,
    expiresAt: new Date(Date.now() + CLAIM_ANSWER_DAYS * 86_400_000),
  });
  if (!id) throw new AppError('claim_waiting', 409);

  // 4. tell the finder (a guest finder by the email they left)
  const finder = found.ownerId ? await findContact(found.ownerId) : null;
  const to = finder?.email ?? found.guestEmail;
  const locale: Locale = finder?.locale ?? (found.guestLocale === 'km' ? 'km' : 'en');
  if (to) await queueEmail({ to, locale, template: 'claimToFinder', data: { link: appUrl(`/claims/${id}/answer`) } });
  return id;
}

// =========================
// OWNER'S VIEW
// =========================
export type OwnerClaimView = {
  id: string;
  status: ClaimStatus;
  expiresAt: string;
  lost: PostCard;
  found: PostCard & { petNow: string | null };
  finder: Person | null;
};

export async function getClaimForOwner(viewer: Viewer, id: string): Promise<OwnerClaimView> {
  const row = await findClaim(id);
  if (!row) throw notFound();
  if (row.claim.ownerId !== viewer.id) throw forbidden();
  const [lost, found] = await cardsFor(row.lostPostId, row.foundPostId);
  const foundPost = await findPost(row.foundPostId);
  const finder = row.claim.status === 'yes' && foundPost?.ownerId ? person(await findContact(foundPost.ownerId)) : null;
  return {
    id,
    status: row.claim.status,
    expiresAt: row.claim.expiresAt.toISOString(),
    lost,
    found: { ...found, petNow: foundPost?.petNow ?? null },
    finder,
  };
}

// =========================
// FINDER'S VIEW
// =========================
export type FinderClaimView = {
  id: string;
  status: ClaimStatus;
  expiresAt: string;
  answerText: string;
  answerPhotoUrl: string | null;
  lost: PostCard;
  foundPostId: string;
  owner: Person | null;
};

export async function getClaimForFinder(viewer: Viewer, id: string): Promise<FinderClaimView> {
  const row = await findClaim(id);
  if (!row) throw notFound();
  await ensureFinder(viewer, row.foundPostId);
  const [lost] = await cardsFor(row.lostPostId, row.foundPostId);
  const owner = row.claim.status === 'yes' ? person(await findContact(row.claim.ownerId)) : null;
  return {
    id,
    status: row.claim.status,
    expiresAt: row.claim.expiresAt.toISOString(),
    answerText: row.claim.answerText,
    answerPhotoUrl: row.claim.answerPhotoKey ? photoUrl(row.claim.answerPhotoKey) : null,
    lost,
    foundPostId: row.foundPostId,
    owner,
  };
}

// =========================
// ANSWER (FINDER)
// =========================
// The finder says yes or no to a waiting claim (FR-15). A "yes" shares both phone numbers (FR-16),
// so both posts must still be open: a post its owner closed or staff hid (a scam) shares nothing.
// viewer: the finder (a guest finder becomes the owner of the report here); id: the claim; yes: the answer.
// Returns nothing; the owner gets an email with the answer.
export async function answerClaim(viewer: Viewer, id: string, yes: boolean): Promise<void> {
  const row = await findClaim(id);
  if (!row) throw notFound();
  await ensureFinder(viewer, row.foundPostId);
  // 1. "yes" shares the finder's number, so it must be a checked one
  if (yes && !viewer.phoneVerified) throw new AppError('phone_required', 403);

  // 2. both posts still open (not closed, not hidden)
  const lost = await findPost(row.lostPostId);
  const found = await findPost(row.foundPostId);
  if (!lost || !found || !isOpen(lost) || !isOpen(found)) throw new AppError('post_closed', 409);

  // 3. save the answer while the claim still waits
  const changed = await answerClaimRow(id, yes ? 'yes' : 'no');
  if (!changed) throw new AppError('claim_closed', 409);
  if (yes) await markPairMatched(row.lostPostId, row.foundPostId, row.claim.matchId);

  // 4. tell the owner
  const owner = await findContact(row.claim.ownerId);
  if (owner) {
    await queueEmail({
      to: owner.email,
      locale: owner.locale,
      template: 'claimAnswered',
      data: { yes, petName: petNameFor(lost.name, owner.locale), link: appUrl(`/claims/${id}`) },
    });
  }
}

// =========================
// JOB: EXPIRE CLAIMS
// =========================
export async function expireClaims(): Promise<number> {
  const expired = await expireOldClaims();
  for (const c of expired) {
    const owner = await findContact(c.ownerId);
    const match = await findMatch(c.matchId);
    const lost = match ? await findPost(match.lostPostId) : null;
    if (!owner || !match) continue;
    await queueEmail({
      to: owner.email,
      locale: owner.locale,
      template: 'claimExpired',
      data: { petName: petNameFor(lost?.name ?? null, owner.locale), link: appUrl(`/claims/${c.id}`) },
    });
  }
  return expired.length;
}

// =========================
// HELPERS
// =========================
// Only the person who reported the found pet answers. A guest finder who signs in with the
// email they left gets the report attached here, so the claim email link just works.
async function ensureFinder(viewer: Viewer, foundPostId: string): Promise<void> {
  const found = await findPost(foundPostId);
  if (!found) throw notFound();
  if (found.ownerId === viewer.id) return;
  if (!found.ownerId && found.guestEmail && found.guestEmail.toLowerCase() === viewer.email.toLowerCase()) {
    await updatePost(found.id, { ownerId: viewer.id, finishToken: null, finishedAt: viewer.phoneVerified ? new Date() : null });
    return;
  }
  throw forbidden('claim_not_finder');
}

async function cardsFor(lostId: string, foundId: string): Promise<[PostCard, PostCard]> {
  const cards = await listCardsByIds([lostId, foundId]);
  const lost = cards.find((c) => c.id === lostId);
  const found = cards.find((c) => c.id === foundId);
  if (!lost || !found) throw notFound();
  return [toCard(lost), toCard(found)];
}

// =========================
// START A CLAIM (FORM DATA)
// =========================
// From an alert (match) or a found report's page. The owner picks which open lost post
// it is when they have more than one of the same pet type.
export type ClaimStart = {
  found: PostCard;
  lostOptions: PostCard[];
  lostId: string | null;
  waitingClaimId: string | null;
};

export async function getClaimStart(viewer: Viewer, q: { matchId?: string; foundId?: string; lostId?: string }): Promise<ClaimStart> {
  let foundId = q.foundId;
  let lostId = q.lostId ?? null;
  if (q.matchId) {
    const match = await findMatch(q.matchId);
    if (!match) throw notFound();
    foundId = match.foundPostId;
    lostId = match.lostPostId;
  }
  const found = foundId ? await findPost(foundId) : null;
  if (!found || found.kind !== 'found' || !isOpen(found)) throw notFound();

  const mine = (await listByOwner(viewer.id)).filter(
    (p) => p.kind === 'lost' && !p.hiddenAt && (p.status === 'live' || p.status === 'matched') && p.petType === found.petType,
  );
  if (lostId && !mine.some((p) => p.id === lostId)) throw forbidden('claim_not_yours');
  if (!lostId && mine.length === 1) lostId = mine[0]!.id;

  const match = lostId ? await findMatchByPair(lostId, found.id) : null;
  const last = match ? await lastClaimForMatch(match.id) : null;
  const [foundCard] = (await listCardsByIds([found.id])).map(toCard);
  return {
    found: foundCard!,
    lostOptions: mine.map(toCard),
    lostId,
    waitingClaimId: last && last.status !== 'expired' ? last.id : null,
  };
}
