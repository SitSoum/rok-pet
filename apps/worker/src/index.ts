import { ensureQueue, getBoss, JOBS, type JobName } from '@rokpet/core/shared/queue';
import { embedPhotos } from './jobs/embedPhotos';
import { expireClaims } from './jobs/expireClaims';
import { findMatches } from './jobs/findMatches';
import { sendAlerts } from './jobs/sendAlerts';
import { sendEmail } from './jobs/sendEmail';

// =========================
// SETUP
// =========================
// Background jobs, one file each in src/jobs. Each job is thin and calls a service in @rokpet/core.
// A job that throws is retried (retryLimit 3 with backoff, set where it is queued).
const boss = await getBoss({ worker: true });

async function run<T>(name: JobName, handler: (data: T) => Promise<void>) {
  await ensureQueue(name);
  await boss.work<T>(name, async (jobs) => {
    for (const job of jobs) {
      try {
        await handler(job.data);
      } catch (err) {
        console.error(`[${name}] ${job.id}`, err);
        throw err;
      }
    }
  });
}

// =========================
// JOBS
// =========================
await run(JOBS.embedPhotos, embedPhotos);
await run(JOBS.findMatches, findMatches);
await run(JOBS.sendEmail, sendEmail);
await run(JOBS.expireClaims, expireClaims);
await boss.schedule(JOBS.expireClaims, '*/15 * * * *');
await run(JOBS.sendAlerts, sendAlerts);
await boss.schedule(JOBS.sendAlerts, '0 * * * *');
console.log('[worker] ready');

// =========================
// SHUTDOWN
// =========================
const stop = async () => {
  await boss.stop({ graceful: true });
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
