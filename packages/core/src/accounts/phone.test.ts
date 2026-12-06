import { describe, expect, it } from 'vitest';
import { containsPhoneNumber, formatKhPhone, isKhPhone, maskKhPhone, normalizeKhPhone } from './phone';

describe('normalizeKhPhone', () => {
  it('turns the local, spaced and +855 forms into one form', () => {
    expect(normalizeKhPhone('012 345 678')).toBe('+85512345678');
    expect(normalizeKhPhone('+855 12 345 678')).toBe('+85512345678');
    expect(normalizeKhPhone('855-12-345-678')).toBe('+85512345678');
    expect(normalizeKhPhone('+855 012 345 678')).toBe('+85512345678');
  });

  it('keeps 9-digit numbers', () => {
    expect(normalizeKhPhone('096 555 2100')).toBe('+855965552100');
  });

  it('rejects numbers that are not Cambodian or the wrong length', () => {
    expect(normalizeKhPhone('+66 81 234 5678')).toBeNull();
    expect(normalizeKhPhone('012 345')).toBeNull();
    expect(normalizeKhPhone('hello')).toBeNull();
  });
});

describe('display', () => {
  it('formats and masks', () => {
    expect(formatKhPhone('+85512345678')).toBe('012 345 678');
    expect(maskKhPhone('+85512345678')).toBe('012 *** 678');
    expect(isKhPhone('+85512345678')).toBe(true);
    expect(isKhPhone('012345678')).toBe(false);
  });
});

describe('containsPhoneNumber', () => {
  it('finds a number hidden in text', () => {
    expect(containsPhoneNumber('Toul Kork, call 097 123 456')).toBe(true);
    expect(containsPhoneNumber('call 0971-23-456')).toBe(true);
  });

  it('leaves normal text alone', () => {
    expect(containsPhoneNumber('Near Toul Kork market, red collar')).toBe(false);
    expect(containsPhoneNumber('Reward $50, lost 4 Dec 2026')).toBe(false);
  });
});
