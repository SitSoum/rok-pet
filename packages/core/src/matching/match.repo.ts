import { db, schema } from '@rokpet/db';
import { and, eq, inArray, sql } from 'drizzle-orm';
import {
  MATCH_FOUND_AFTER_LOST_DAYS,
  MATCH_FOUND_BEFORE_LOST_DAYS,
  MATCH_MAX_PER_POST,
  MATCH_MIN_SCORE,
  MATCH_RADIUS_KM,
  UNFINISHED_REPORT_HIDE_HOURS,
} from '../shared/rules';

const { photos, photoEmbeddings, matches } = schema;

// =========================
// PHOTO FINGERPRINTS
// =========================
// Photos of a post that have no fingerprint yet
export async function photosWithoutEmbedding(postId: string) {
  return db
    .select({ id: photos.id, key: photos.storageKey })
    .from(photos)
    .leftJoin(photoEmbeddings, eq(photoEmbeddings.photoId, photos.id))
    .where(and(eq(photos.postId, postId), sql`${photoEmbeddings.photoId} is null`));
}

export async function saveEmbedding(photoId: string, vector: number[], model: string) {
  await db.insert(photoEmbeddings).values({ photoId, embedding: vector, model }).onConflictDoNothing();
}

// =========================
// FIND LOOK-ALIKES
// =========================
// Posts of the other kind and the same pet type, open and public, within the radius and the
// time window, scored by their closest photo pair (cosine similarity, same fingerprint model).
// Plain table names: the query builder would drop the prefixes inside this raw query.
export type Candidate = { otherId: string; score: number; distanceM: number };

export async function findCandidates(postId: string): Promise<Candidate[]> {
  const rows = await db.execute<{ other_id: string; score: number; distance_m: number }>(sql`
    select o.id as other_id,
           max(1 - (e1.embedding <=> e2.embedding))::real as score,
           round(ST_Distance(p.point::geography, o.point::geography))::int as distance_m
    from posts p
    join photos ph1 on ph1.post_id = p.id
    join photo_embeddings e1 on e1.photo_id = ph1.id
    join posts o on o.kind <> p.kind and o.pet_type = p.pet_type
    join photos ph2 on ph2.post_id = o.id
    join photo_embeddings e2 on e2.photo_id = ph2.id and e2.model = e1.model
    where p.id = ${postId}
      -- never pair two posts of the same person
      and (p.owner_id is null or o.owner_id is null or p.owner_id <> o.owner_id)
      and o.hidden_at is null
      and o.status in ('live', 'matched')
      and (o.kind = 'lost' or o.finished_at is not null
           or o.created_at > now() - make_interval(hours => ${UNFINISHED_REPORT_HIDE_HOURS}))
      and ST_DWithin(p.point::geography, o.point::geography, ${MATCH_RADIUS_KM * 1000})
      and (case when p.kind = 'found' then p.seen_at else o.seen_at end)
          between (case when p.kind = 'lost' then p.seen_at else o.seen_at end) - make_interval(days => ${MATCH_FOUND_BEFORE_LOST_DAYS})
              and (case when p.kind = 'lost' then p.seen_at else o.seen_at end) + make_interval(days => ${MATCH_FOUND_AFTER_LOST_DAYS})
    group by o.id, p.point, o.point
    having max(1 - (e1.embedding <=> e2.embedding)) >= ${MATCH_MIN_SCORE}
    order by score desc
    limit ${MATCH_MAX_PER_POST}
  `);
  return rows.map((r) => ({ otherId: r.other_id, score: Number(r.score), distanceM: Number(r.distance_m) }));
}

// New pairs only: a pair found before keeps its status ("not mine" stays not mine)
export async function insertMatches(rows: { lostPostId: string; foundPostId: string; score: number; distanceM: number }[]) {
  if (rows.length === 0) return [];
  return db
    .insert(matches)
    .values(rows)
    .onConflictDoNothing({ target: [matches.lostPostId, matches.foundPostId] })
    .returning({ id: matches.id, lostPostId: matches.lostPostId, score: matches.score });
}

export async function markEmailed(ids: string[]) {
  if (ids.length === 0) return;
  await db.update(matches).set({ emailedAt: new Date() }).where(inArray(matches.id, ids));
}

// =========================
// ONE MATCH
// =========================
export async function findMatch(id: string) {
  const [row] = await db.select().from(matches).where(eq(matches.id, id)).limit(1);
  return row ?? null;
}

export async function findMatchByPair(lostPostId: string, foundPostId: string) {
  const [row] = await db
    .select()
    .from(matches)
    .where(and(eq(matches.lostPostId, lostPostId), eq(matches.foundPostId, foundPostId)))
    .limit(1);
  return row ?? null;
}

// A claim from the found report's page when the photos did not match: the pair is saved
// with score 0 so the claim has a match to hang on
export async function ensureMatch(lostPostId: string, foundPostId: string) {
  const found = await findMatchByPair(lostPostId, foundPostId);
  if (found) return found;
  const [distance] = await db.execute<{ m: number }>(sql`
    select round(ST_Distance(l.point::geography, f.point::geography))::int as m
    from posts l, posts f where l.id = ${lostPostId} and f.id = ${foundPostId}
  `);
  await db
    .insert(matches)
    .values({ lostPostId, foundPostId, score: 0, distanceM: Number(distance?.m ?? 0), status: 'checked' })
    .onConflictDoNothing({ target: [matches.lostPostId, matches.foundPostId] });
  return (await findMatchByPair(lostPostId, foundPostId))!;
}

export async function setMatchStatus(id: string, status: 'new' | 'checked' | 'not_mine') {
  await db.update(matches).set({ status }).where(eq(matches.id, id));
}

// =========================
// THE OWNER'S ALERTS
// =========================
// Look-alikes for the viewer's open lost posts, with the latest claim on each.
// "Not mine" ones drop out. A found report that went private (hidden, closed, unfinished
// for too long) drops out too.
export type AlertRow = {
  match_id: string;
  status: 'new' | 'checked';
  score: number;
  distance_m: number;
  lost_id: string;
  lost_name: string | null;
  lost_main_key: string | null;
  found_id: string;
  claim_id: string | null;
  claim_status: 'waiting' | 'yes' | 'no' | 'expired' | null;
};

export async function listAlertRows(ownerId: string, onlyNew: boolean | null) {
  return db.execute<AlertRow>(sql`
    select m.id as match_id, m.status, m.score, m.distance_m,
           l.id as lost_id, l.name as lost_name,
           (select ph.storage_key from photos ph where ph.post_id = l.id order by ph.is_main desc, ph.position limit 1) as lost_main_key,
           f.id as found_id,
           c.id as claim_id, c.status as claim_status
    from matches m
    join posts l on l.id = m.lost_post_id
    join posts f on f.id = m.found_post_id
    left join lateral (
      select id, status from claims where claims.match_id = m.id order by created_at desc limit 1
    ) c on true
    where l.owner_id = ${ownerId}
      and l.status in ('live', 'matched')
      and m.status <> 'not_mine'
      ${onlyNew === null ? sql`` : onlyNew ? sql`and m.status = 'new'` : sql`and m.status = 'checked'`}
      and f.hidden_at is null
      and f.status in ('live', 'matched')
      and (f.finished_at is not null or f.created_at > now() - make_interval(hours => ${UNFINISHED_REPORT_HIDE_HOURS}))
    order by (m.status = 'new') desc, m.score desc, m.created_at desc
    limit 100
  `);
}

export async function countNew(ownerId: string): Promise<number> {
  const [row] = await db.execute<{ n: number }>(sql`
    select count(*)::int as n
    from matches m
    join posts l on l.id = m.lost_post_id
    join posts f on f.id = m.found_post_id
    where l.owner_id = ${ownerId} and l.status in ('live', 'matched') and m.status = 'new'
      and f.hidden_at is null and f.status in ('live', 'matched')
      and (f.finished_at is not null or f.created_at > now() - make_interval(hours => ${UNFINISHED_REPORT_HIDE_HOURS}))
  `);
  return Number(row?.n ?? 0);
}
