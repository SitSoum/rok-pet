import { embedPostPhotos } from '@rokpet/core/matching/match.service';

// Fingerprint the post's photos, then queue find-matches
export async function embedPhotos(data: { postId: string }) {
  await embedPostPhotos(data.postId);
}
