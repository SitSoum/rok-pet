// =========================
// PRODUCTION SETTINGS CHECK
// =========================
// Locally every outside service has a stand-in (the outbox folder, the grey-thumbnail fingerprint),
// so nothing here is needed. A production server must not quietly fall back to those: it stops at
// start-up and names every setting that is missing.

const shared = ['DATABASE_URL', 'APP_URL', 'SIMILARITY_URL'];

export const NEEDED = {
  web: [...shared, 'BETTER_AUTH_SECRET', 'BETTER_AUTH_URL', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'TELEGRAM_BOT_TOKEN', 'TELEGRAM_BOT_USERNAME'],
  worker: [...shared, 'BREVO_API_KEY', 'BREVO_SENDER_EMAIL', 'TELEGRAM_BOT_TOKEN'],
} as const;

export function checkProductionEnv(app: keyof typeof NEEDED): void {
  if (process.env.NODE_ENV !== 'production') return;
  const missing: string[] = NEEDED[app].filter((name) => !process.env[name]);
  if (process.env.DEV_LOGIN === 'on') missing.push('DEV_LOGIN must be off');
  if (missing.length > 0) throw new Error(`${app} cannot start in production. Missing or wrong: ${missing.join(', ')}`);
}
