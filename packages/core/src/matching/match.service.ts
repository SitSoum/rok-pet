import { photoUrl, storage } from '@rokpet/clients/storage';
import { embedImage } from '@rokpet/clients/embed';
import { findContact } from '../accounts/user.repo';
import { petNameFor, queueEmail } from '../alerts/emails';
import { findPost, listCardsByIds } from '../posts/post.repo';
import { toCard, type PostCard } from '../posts/post.view';
import { forbidden, notFound } from '../shared/errors';
import { enqueue, JOBS } from '../shared/queue';
import { MATCH_VERY_SIMILAR } from '../shared/rules';
import { appUrl, type Viewer } from '../shared/viewer';
import {
  countNew,
  findCandidates,
  findMatch,
  insertMatches,
  listAlertRows,
  markEmailed,
  photosWithoutEmbedding,
  saveEmbedding,
  setMatchStatus,
} from './match.repo';

// =========================
// JOB: EMBED PHOTOS
// =========================
// Fingerprint each new photo of a post, then look for matches. A photo that is gone
// (post deleted meanwhile) is skipped; a service error throws so the job retries.
export async function embedPostPhotos(postId: string): Promise<void> {
  const files = await storage();
  for (const photo of await photosWithoutEmbedding(postId)) {
    const bytes = await files.get(photo.key);
    if (!bytes) continue;
    const { vector, model } = await embedImage(bytes);
    await saveEmbedding(photo.id, vector, model);
  }
  await enqueue(JOBS.findMatches, { postId });
}

// =========================
// JOB: FIND MATCHES
// =========================
// Save new look-alike pairs, then email each lost post's owner once for this run
// (the closest new one), so a new lost post with many look-alikes is one email, not ten.
export async function findMatchesFor(postId: string): Promise<number> {
  const post = await findPost(postId);
  if (!post || post.hiddenAt || (post.status !== 'live' && post.status !== 'matched')) return 0;

  const candidates = await findCandidates(postId);
  const created = await insertMatches(
    candidates.map((c) => ({
      lostPostId: post.kind === 'lost' ? post.id : c.otherId,
      foundPostId: post.kind === 'found' ? post.id : c.otherId,
      score: c.score,
      distanceM: c.distanceM,
    })),
  );

  const bestPerLost = new Map<string, (typeof created)[number]>();
  for (const m of created) {
    const before = bestPerLost.get(m.lostPostId);
    if (!before || m.score > before.score) bestPerLost.set(m.lostPostId, m);
  }

  const emailed: string[] = [];
  for (const m of bestPerLost.values()) {
    const lost = m.lostPostId === post.id ? post : await findPost(m.lostPostId);
    const owner = lost?.ownerId ? await findContact(lost.ownerId) : null;
    if (!lost || !owner) continue;
    await queueEmail({
      to: owner.email,
      locale: owner.locale,
      template: 'matchFound',
      data: {
        petName: petNameFor(lost.name, owner.locale),
        place: post.kind === 'found' ? post.placeText : lost.placeText,
        link: appUrl('/alerts'),
        postsLink: appUrl('/me/posts'),
      },
    });
    emailed.push(m.id);
  }
  await markEmailed(emailed);
  return created.length;
}

// =========================
// THE OWNER'S ALERTS
// =========================
export type AlertItem = {
  matchId: string;
  status: 'new' | 'checked';
  // a word, never the raw score
  likeness: 'verySimilar' | 'similar' | null;
  distanceM: number;
  lost: { id: string; name: string | null; photoUrl: string | null };
  found: PostCard;
  claim: { id: string; status: 'waiting' | 'yes' | 'no' | 'expired' } | null;
};

export async function listAlerts(viewer: Viewer, tab: 'all' | 'new' | 'checked'): Promise<AlertItem[]> {
  const rows = await listAlertRows(viewer.id, tab === 'all' ? null : tab === 'new');
  const cards = new Map((await listCardsByIds(rows.map((r) => r.found_id))).map((c) => [c.id, toCard(c)]));
  return rows.flatMap((r) => {
    const found = cards.get(r.found_id);
    if (!found) return [];
    const score = Number(r.score);
    return [
      {
        matchId: r.match_id,
        status: r.status,
        likeness: score >= MATCH_VERY_SIMILAR ? 'verySimilar' : score > 0 ? 'similar' : null,
        distanceM: Number(r.distance_m),
        lost: { id: r.lost_id, name: r.lost_name, photoUrl: r.lost_main_key ? photoUrl(r.lost_main_key) : null },
        found,
        claim: r.claim_id && r.claim_status ? { id: r.claim_id, status: r.claim_status } : null,
      },
    ];
  });
}

export async function countNewAlerts(viewer: Viewer | null): Promise<number> {
  return viewer ? countNew(viewer.id) : 0;
}

// "Checked" when the owner opens it, "Not mine" when they say so. Only the lost post's owner.
export async function markMatch(viewer: Viewer, matchId: string, status: 'checked' | 'not_mine'): Promise<void> {
  const match = await findMatch(matchId);
  if (!match) throw notFound();
  const lost = await findPost(match.lostPostId);
  if (!lost || lost.ownerId !== viewer.id) throw forbidden('match_not_yours');
  // opening a match never undoes "not mine"
  if (status === 'checked' && match.status !== 'new') return;
  await setMatchStatus(matchId, status);
}
