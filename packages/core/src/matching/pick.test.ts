import { describe, expect, it } from 'vitest';
import { isLikely, likenessOf, pickMatches } from './pick';

// Scores measured on our test photos (7 Dec): the same pet in a different place often scores low
const c = (name: string, score: number) => ({ name, score });

describe('pickMatches', () => {
  it('keeps a lost dog\'s true found reports though they score far under the sure bar', () => {
    // Bo's portrait against the found dogs nearby: his own (car, hall) and Sunny
    const picked = pickMatches([c('bo-running', 0.05), c('sunny', 0.2), c('bo-limousine', 0.21), c('bo-lounging', 0.21)]);
    expect(picked.map((p) => p.name)).toEqual(['bo-limousine', 'bo-lounging', 'sunny']);
  });

  it('keeps the only nearby report even when it scores low', () => {
    expect(pickMatches([c('sunny-walking', 0.49)])).toHaveLength(1);
  });

  it('drops photos that look nothing alike', () => {
    expect(pickMatches([c('a', 0.14), c('b', 0.02), c('c', -0.03)])).toEqual([]);
  });

  it('keeps every sure match beyond the closest three, up to ten', () => {
    const sure = Array.from({ length: 12 }, (_, i) => c(`s${i}`, 0.9 - i * 0.01));
    expect(pickMatches([...sure, c('weak', 0.3)])).toHaveLength(10);
  });

  it('keeps no weak pick once three closer ones are in', () => {
    const picked = pickMatches([c('tom-2', 0.73), c('tom-4', 0.7), c('tom-3', 0.6), c('manis', 0.43), c('tom-1', 0.34)]);
    expect(picked.map((p) => p.name)).toEqual(['tom-2', 'tom-4', 'tom-3']);
  });
});

describe('likeness word and email wording', () => {
  it('gives a weak pick no word and "might be" wording', () => {
    expect(likenessOf(0.3)).toBeNull();
    expect(isLikely(0.3)).toBe(false);
  });

  it('calls a sure match similar, and a near copy very similar', () => {
    expect(likenessOf(0.6)).toBe('similar');
    expect(isLikely(0.6)).toBe(true);
    expect(likenessOf(0.85)).toBe('verySimilar');
  });
});
