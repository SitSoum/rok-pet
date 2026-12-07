import { randomUUID } from 'node:crypto';
import { saveDevMessage } from '@rokpet/clients/devOutbox';
import { sendTelegramMessage } from '@rokpet/clients/telegram';
import { findContact } from '../accounts/user.repo';
import { findChatIdByPhone } from '../accounts/telegramLink.repo';
import { petNameFor, type Locale } from '../alerts/emails';
import { enqueue, JOBS } from '../shared/queue';
import { TELEGRAM_BATCH_SECONDS, TELEGRAM_MAX_REMINDERS, TELEGRAM_REMIND_MINUTES } from '../shared/rules';
import { appUrl } from '../shared/viewer';
import { countReminder, findRound, findUserByChat, listUnread, markAllSeen, startRound, takeUnsent } from './telegramAlert.repo';
import { SEEN_DATA, seenReply, telegramAlertText } from './telegramAlert.text';

export type TelegramMatchesJob = { ownerId: string; round?: string };

// =========================
// AFTER NEW MATCHES
// =========================
// Wait a minute first, so matches found close together (several posts, several photos) go out
// as one message. Every job sends what is still unsent, so an extra job sends nothing.
export async function queueTelegramAlert(ownerId: string): Promise<void> {
  await enqueue(JOBS.telegramMatches, { ownerId } satisfies TelegramMatchesJob, { startAfterSeconds: TELEGRAM_BATCH_SECONDS });
}

// =========================
// JOB: TELEGRAM MATCHES
// =========================
// Without a round: the first message for every unsent match. With a round: a reminder, sent only
// while that round is the latest, under the cap, and something is still unread.
export async function sendTelegramMatches(job: TelegramMatchesJob): Promise<'sent' | 'nothing'> {
  const owner = await findContact(job.ownerId);
  const chatId = owner?.phone ? await findChatIdByPhone(owner.phone) : null; // phone only once verified
  if (!owner || !chatId) return 'nothing'; // no Telegram for this person: the email still goes
  const locale: Locale = owner.locale;

  let rows: { lostName: string | null }[];
  let round: string;
  if (job.round) {
    const current = await findRound(owner.id);
    if (!current || current.round !== job.round || current.reminders >= TELEGRAM_MAX_REMINDERS) return 'nothing';
    rows = await listUnread(owner.id);
    if (rows.length === 0) return 'nothing';
    await countReminder(owner.id);
    round = job.round;
  } else {
    rows = await takeUnsent(owner.id);
    if (rows.length === 0) return 'nothing';
    round = randomUUID();
    await startRound(owner.id, round);
  }

  const { text, seenButton } = telegramAlertText({
    count: rows.length,
    names: rows.map((r) => petNameFor(r.lostName, locale)),
    reminder: !!job.round,
    link: appUrl('/alerts'),
    locale,
  });
  await deliver(chatId, text, seenButton);

  const current = job.round ? await findRound(owner.id) : null;
  if (!job.round || (current && current.reminders < TELEGRAM_MAX_REMINDERS)) {
    await enqueue(JOBS.telegramMatches, { ownerId: owner.id, round } satisfies TelegramMatchesJob, {
      startAfterSeconds: TELEGRAM_REMIND_MINUTES * 60,
    });
  }
  return 'sent';
}

// Locally without a bot token, the message lands in the outbox folder like the emails
async function deliver(chatId: string, text: string, seenButton: string): Promise<void> {
  if (process.env.TELEGRAM_BOT_TOKEN) return sendTelegramMessage(chatId, text, [{ text: seenButton, data: SEEN_DATA }]);
  await saveDevMessage(`telegram_${chatId}`, `To Telegram chat: ${chatId}\n[button: ${seenButton}]\n\n${text}`);
}

// =========================
// READ
// =========================
// Opening Alerts counts as read
export async function markMatchesSeen(ownerId: string): Promise<void> {
  await markAllSeen(ownerId);
}

// The "Seen" button in Telegram: answers in the person's language, or null if the chat is unknown
export async function seenFromTelegram(chatId: string): Promise<string | null> {
  const person = await findUserByChat(chatId);
  if (!person) return null;
  await markAllSeen(person.id);
  return seenReply(person.locale as Locale);
}
