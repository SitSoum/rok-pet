import PgBoss from 'pg-boss';

// =========================
// SETUP
// =========================
// Background jobs live in src/jobs, one file each (embedPhotos, findMatches, sendEmail,
// expireClaims, hideUnfinished). Each job is thin and calls a service in @rokpet/core.
const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');

const boss = new PgBoss(url);
boss.on('error', (err) => console.error('[worker]', err));
await boss.start();
console.log('[worker] ready, no jobs registered yet');

// =========================
// SHUTDOWN
// =========================
const stop = async () => {
  await boss.stop({ graceful: true });
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
