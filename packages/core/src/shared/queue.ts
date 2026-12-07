import PgBoss from 'pg-boss';

// =========================
// JOB NAMES
// =========================
// The website only adds jobs. apps/worker runs them.
export const JOBS = {
  embedPhotos: 'embed-photos', // { postId }
  findMatches: 'find-matches', // { postId }
  sendEmail: 'send-email', // EmailJob
  expireClaims: 'expire-claims', // every 15 minutes
  sendAlerts: 'send-alerts', // every hour
  telegramMatches: 'telegram-matches', // { ownerId, round? } first message, or a reminder of that round
} as const;
export type JobName = (typeof JOBS)[keyof typeof JOBS];

// =========================
// SENDER
// =========================
// One pg-boss per process, started on first use. pg-boss 10 needs each queue created first.
let boss: Promise<PgBoss> | null = null;
const created = new Set<string>();

// The website only sends (no upkeep, no timers). The worker passes { worker: true } first,
// which turns on pg-boss upkeep and the schedule.
export function getBoss(opts: { worker?: boolean } = {}): Promise<PgBoss> {
  if (!boss) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not set');
    const instance = new PgBoss({ connectionString: url, supervise: !!opts.worker, schedule: !!opts.worker });
    instance.on('error', (err) => console.error('[queue]', err));
    boss = instance.start().then(() => instance);
  }
  return boss;
}

export async function ensureQueue(name: JobName): Promise<PgBoss> {
  const b = await getBoss();
  if (!created.has(name)) {
    await b.createQueue(name);
    created.add(name);
  }
  return b;
}

// retryLimit 3 with backoff: a mail server or the photo service being down for a minute loses nothing
export async function enqueue(name: JobName, data: object, opts: { startAfterSeconds?: number } = {}): Promise<void> {
  const b = await ensureQueue(name);
  await b.send(name, data, { retryLimit: 3, retryDelay: 30, retryBackoff: true, startAfter: opts.startAfterSeconds });
}
