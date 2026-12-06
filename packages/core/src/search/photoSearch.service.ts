import { embedImage } from '@rokpet/clients/embed';
import { db, schema } from '@rokpet/db';
import { and, desc, eq, sql } from 'drizzle-orm';
import { preparePhoto } from '../posts/photo.service';
import { isPublic, listCardsByIds } from '../posts/post.repo';
import { toCard, type PostCard } from '../posts/post.view';
import { MATCH_VERY_SIMILAR, PHOTO_SEARCH_LIMIT, PHOTO_SEARCH_MIN_SCORE } from '../shared/rules';

const { posts, photos, photoEmbeddings } = schema;

export type PhotoResult = PostCard & { likeness: 'verySimilar' | 'similar' };

// The fingerprint goes back to the browser so "Email me new matches" can save it
// without keeping the photo. The photo itself is never stored.
export type PhotoSearch = { results: PhotoResult[]; fingerprint: { vector: number[]; model: string } };

// =========================
// SEARCH BY PHOTO
// =========================
// 1. clean the photo like an upload (turn, shrink, drop GPS)  2. fingerprint it
// 3. public posts whose closest photo is alike enough, closest first
export async function searchByPhoto(file: File): Promise<PhotoSearch> {
  const bytes = await preparePhoto(file);
  const { vector, model } = await embedImage(bytes);
  const results = await closestPosts(vector, model);
  return { results, fingerprint: { vector, model } };
}

export async function closestPosts(vector: number[], model: string): Promise<PhotoResult[]> {
  const target = sql`${`[${vector.join(',')}]`}::vector`;
  const score = sql<number>`max(1 - (${photoEmbeddings.embedding} <=> ${target}))`;
  const rows = await db
    .select({ id: posts.id, score })
    .from(posts)
    .innerJoin(photos, eq(photos.postId, posts.id))
    .innerJoin(photoEmbeddings, eq(photoEmbeddings.photoId, photos.id))
    .where(and(isPublic(), eq(photoEmbeddings.model, model)))
    .groupBy(posts.id)
    .having(sql`${score} >= ${PHOTO_SEARCH_MIN_SCORE}`)
    .orderBy(desc(score))
    .limit(PHOTO_SEARCH_LIMIT);

  const cards = new Map((await listCardsByIds(rows.map((r) => r.id))).map((c) => [c.id, toCard(c)]));
  return rows.flatMap((r) => {
    const card = cards.get(r.id);
    return card ? [{ ...card, likeness: Number(r.score) >= MATCH_VERY_SIMILAR ? 'verySimilar' : 'similar' }] : [];
  });
}
