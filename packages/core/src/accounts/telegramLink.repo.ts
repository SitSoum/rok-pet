import { db, schema } from '@rokpet/db';
import { eq } from 'drizzle-orm';

// The bot saves the chat when a person shares their own contact (their real number).
// The phone check sends its code to that chat.

// =========================
// QUERIES
// =========================
export async function findChatIdByPhone(phoneNumber: string): Promise<string | null> {
  const rows = await db
    .select({ chatId: schema.telegramLinks.chatId })
    .from(schema.telegramLinks)
    .where(eq(schema.telegramLinks.phoneNumber, phoneNumber))
    .limit(1);
  return rows[0]?.chatId ?? null;
}

export async function saveTelegramLink(phoneNumber: string, chatId: string): Promise<void> {
  await db
    .insert(schema.telegramLinks)
    .values({ phoneNumber, chatId })
    .onConflictDoUpdate({ target: schema.telegramLinks.phoneNumber, set: { chatId, linkedAt: new Date() } });
}
