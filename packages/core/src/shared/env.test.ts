import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkProductionEnv, NEEDED } from './env';

afterEach(() => vi.unstubAllEnvs());

describe('checkProductionEnv', () => {
  it('does nothing outside production', () => {
    vi.stubEnv('NODE_ENV', 'development');
    expect(() => checkProductionEnv('web')).not.toThrow();
  });

  it('names every missing key in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    for (const name of NEEDED.worker) vi.stubEnv(name, '');
    vi.stubEnv('BREVO_API_KEY', 'set');
    expect(() => checkProductionEnv('worker')).toThrow(/BREVO_SENDER_EMAIL/);
    expect(() => checkProductionEnv('worker')).not.toThrow(/BREVO_API_KEY/);
  });

  it('refuses the test sign-in in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    for (const name of NEEDED.web) vi.stubEnv(name, 'set');
    vi.stubEnv('DEV_LOGIN', 'on');
    expect(() => checkProductionEnv('web')).toThrow(/DEV_LOGIN/);
    vi.stubEnv('DEV_LOGIN', 'off');
    expect(() => checkProductionEnv('web')).not.toThrow();
  });
});
