import { describe, expect, it } from 'vitest';
import { adminPostFilters, dismissInput, hideInput, landmarkInput } from './admin.rules';

describe('staff reasons', () => {
  it('a hide needs a real reason', () => {
    expect(hideInput.safeParse({ reason: ' ok ' }).success).toBe(false);
    expect(hideInput.safeParse({ reason: 'Asks for money' }).success).toBe(true);
  });

  it('dismissing reports may skip the reason', () => {
    expect(dismissInput.safeParse({}).success).toBe(true);
  });
});

describe('landmarkInput', () => {
  const ok = { nameEn: 'Wat Botum', kind: 'pagoda', lat: 11.556, lng: 104.93 };

  it('keeps places inside Cambodia', () => {
    expect(landmarkInput.safeParse(ok).success).toBe(true);
    expect(landmarkInput.safeParse({ ...ok, lat: 20 }).success).toBe(false);
  });

  it('turns an empty Khmer name into null', () => {
    expect(landmarkInput.parse({ ...ok, nameKm: '  ' }).nameKm).toBeNull();
  });
});

describe('adminPostFilters', () => {
  it('reads the page from the address and starts at 1', () => {
    expect(adminPostFilters.parse({ page: '3' }).page).toBe(3);
    expect(adminPostFilters.parse({}).page).toBe(1);
  });
});
