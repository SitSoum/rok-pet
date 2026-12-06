import { describe, expect, it } from 'vitest';
import { containsPhoneNumber, countryOf, formatPhone, isPhone, maskPhone, normalizePhone } from './phone';

describe('normalizePhone: Cambodia (the default)', () => {
  it('turns the local, spaced and +855 forms into one form', () => {
    expect(normalizePhone('012 345 678')).toBe('+85512345678');
    expect(normalizePhone('+855 12 345 678')).toBe('+85512345678');
    expect(normalizePhone('855-12-345-678')).toBe('+85512345678');
    expect(normalizePhone('+855 012 345 678')).toBe('+85512345678');
  });

  it('keeps 9-digit numbers', () => {
    expect(normalizePhone('096 555 2100')).toBe('+855965552100');
  });

  it('rejects the wrong length and non-numbers', () => {
    expect(normalizePhone('012 345')).toBeNull();
    expect(normalizePhone('hello')).toBeNull();
  });
});

describe('normalizePhone: other countries', () => {
  it('reads a local number with the picked country', () => {
    expect(normalizePhone('081 234 5678', 'TH')).toBe('+66812345678');
    expect(normalizePhone('06 12 34 56 78', 'FR')).toBe('+33612345678');
  });

  it('a typed +code wins over the picked country', () => {
    expect(normalizePhone('+66 81 234 5678', 'KH')).toBe('+66812345678');
    expect(countryOf('+66 81 234 5678')).toBe('TH');
    expect(countryOf('081 234 5678')).toBeNull();
  });
});

describe('display', () => {
  it('shows Cambodian numbers the local way, others the international way', () => {
    expect(formatPhone('+85512345678')).toBe('012 345 678');
    expect(formatPhone('+66812345678')).toBe('+66 81 234 5678');
  });

  it('masks for staff', () => {
    expect(maskPhone('+85512345678')).toBe('012 *** 678');
    expect(maskPhone('+66812345678')).toBe('+66 *** 678');
  });

  it('only stored numbers count', () => {
    expect(isPhone('+85512345678')).toBe(true);
    expect(isPhone('012345678')).toBe(false);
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
