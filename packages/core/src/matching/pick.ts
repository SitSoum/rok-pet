import { MATCH_FLOOR_SCORE, MATCH_MAX_PER_POST, MATCH_SURE_SCORE, MATCH_TOP_PER_POST, MATCH_VERY_SIMILAR } from '../shared/rules';

// =========================
// WHICH LOOK-ALIKES BECOME MATCHES
// =========================
// Every candidate already passed place, time and pet type. Keep the closest few, and any
// beyond them that look sure, up to the cap.
export function pickMatches<T extends { score: number }>(candidates: T[]): T[] {
  return [...candidates]
    .filter((c) => c.score >= MATCH_FLOOR_SCORE)
    .sort((a, b) => b.score - a.score)
    .filter((c, rank) => rank < MATCH_TOP_PER_POST || c.score >= MATCH_SURE_SCORE)
    .slice(0, MATCH_MAX_PER_POST);
}

// The word shown in Alerts. A weak pick gets none: it is there to check, not a claim.
export function likenessOf(score: number): 'verySimilar' | 'similar' | null {
  if (score >= MATCH_VERY_SIMILAR) return 'verySimilar';
  return score >= MATCH_SURE_SCORE ? 'similar' : null;
}

// The match email says "looks like" for a sure match and "might be" for a weak pick
export const isLikely = (score: number) => score >= MATCH_SURE_SCORE;
