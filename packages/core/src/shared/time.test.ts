import { describe, expect, it } from 'vitest';
import { addDays, formatLocal, formatLocalTagged } from './time';

describe('time', () => {
  it('shows a UTC time in Phnom Penh time', () => {
    // 01:00 UTC is 8:00 am in Phnom Penh
    expect(formatLocal(new Date('2026-12-06T01:00:00Z'))).toBe('6 Dec, 8:00 am');
  });

  it('crosses midnight into the next local day', () => {
    expect(formatLocal(new Date('2026-12-04T18:30:00Z'))).toBe('5 Dec, 1:30 am');
  });

  it('adds the UTC+7 tag', () => {
    expect(formatLocalTagged(new Date('2026-12-04T11:00:00Z'))).toBe('4 Dec, 6:00 pm (UTC+7)');
  });

  it('adds whole days for the claim expiry', () => {
    expect(addDays(new Date('2026-12-06T01:00:00Z'), 3).toISOString()).toBe('2026-12-09T01:00:00.000Z');
  });
});
