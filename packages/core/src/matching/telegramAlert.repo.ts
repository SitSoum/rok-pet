import { db, schema } from '@rokpet/db';
import { eq, sql } from 'drizzle-orm';
import { UNFINISHED_REPORT_HIDE_HOURS } from '../shared/rules';

// Matches an owner can still act on: their lost post is open, the found report is visible
const open = sql`
  l.status in ('live', 'matched')
  and f.hidden_at is null and f.status in ('live', 'matched')
  and (f.finished_at is not null or f.created_at > now() - make_interval(hours => ${UNFINISHED_REPORT_HIDE_HOURS}))`;

// =========================
// CLAIM THE MATCHES FOR ONE MESSAGE
// =========================
// Marks the owner's unsent, unread matches as sent and returns their lost pets' names. Two jobs
// running at once cannot both claim a match: the second waits for the row and finds it taken.
export async function takeUnsent(ownerId: string): Promise<{ lostName: string | null }[]> {
  return db.execute<{ lostName: string | null }>(sql`
    update matches m set telegram_at = now()
    from posts l, posts f
    where l.id = m.lost_post_id and f.id = m.found_post_id
      and l.owner_id = ${ownerId} and m.telegram_at is null and m.seen_at is null
      and m.status = 'new' and ${open}
    returning l.name as "lostName"`);
}

// Unread matches already sent, for a reminder
export async function listUnread(ownerId: string): Promise<{ lostName: string | null }[]> {
  return db.execute<{ lostName: string | null }>(sql`
    select l.name as "lostName"
    from matches m join posts l on l.id = m.lost_post_id join posts f on f.id = m.found_post_id
    where l.owner_id = ${ownerId} and m.telegram_at is not null and m.seen_at is null
      and m.status = 'new' and ${open}`);
}

// Opening Alerts or tapping "Seen": every match of the owner counts as read
export async function markAllSeen(ownerId: string): Promise<number> {
  const rows = await db.execute(sql`
    update matches m set seen_at = now()
    from posts l
    where l.id = m.lost_post_id and l.owner_id = ${ownerId} and m.seen_at is null
    returning m.id`);
  return rows.length;
}

// =========================
// REMINDER ROUNDS
// =========================
export async function startRound(userId: string, round: string): Promise<void> {
  const t = schema.telegramNudges;
  await db
    .insert(t)
    .values({ userId, round, reminders: 0, lastSentAt: new Date() })
    .onConflictDoUpdate({ target: t.userId, set: { round, reminders: 0, lastSentAt: new Date() } });
}

export async function findRound(userId: string) {
  const [row] = await db.select().from(schema.telegramNudges).where(eq(schema.telegramNudges.userId, userId));
  return row ?? null;
}

export async function countReminder(userId: string): Promise<void> {
  const t = schema.telegramNudges;
  await db.update(t).set({ reminders: sql`${t.reminders} + 1`, lastSentAt: new Date() }).where(eq(t.userId, userId));
}

// The bot knows a chat, not a person: the chat's phone number leads to the account
export async function findUserByChat(chatId: string): Promise<{ id: string; locale: string } | null> {
  const [row] = await db.execute<{ id: string; locale: string }>(sql`
    select u.id, u.locale from telegram_links t join "user" u on u.phone_number = t.phone_number
    where t.chat_id = ${chatId} and u.phone_number_verified limit 1`);
  return row ?? null;
}
