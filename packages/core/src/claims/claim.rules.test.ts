import { describe, expect, it } from 'vitest';
import { claimInput } from './claim.rules';

const ids = { lostPostId: crypto.randomUUID(), foundPostId: crypto.randomUUID() };

describe('claimInput', () => {
  it('needs an answer of 3 letters or more', () => {
    const r = claimInput.safeParse({ ...ids, answerText: 'ok' });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.message).toBe('answer_required');
  });

  it('takes an answer without a photo', () => {
    expect(claimInput.safeParse({ ...ids, answerText: 'White patch on the left ear' }).success).toBe(true);
  });
});
