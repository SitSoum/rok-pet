// Telegram Bot API: the phone check's code, and match alerts with a "Seen" button.

const API = 'https://api.telegram.org';

function token(): string {
  const value = process.env.TELEGRAM_BOT_TOKEN;
  if (!value) throw new Error('TELEGRAM_BOT_TOKEN is not set');
  return value;
}

// =========================
// SEND MESSAGE
// =========================
// Telegram answers 403 when the person blocked the bot. A button sends its data back to the bot.
export type TelegramButton = { text: string; data: string };

export async function sendTelegramMessage(chatId: string, text: string, buttons: TelegramButton[] = []): Promise<void> {
  const markup = buttons.length > 0 ? { inline_keyboard: [buttons.map((b) => ({ text: b.text, callback_data: b.data }))] } : undefined;
  const res = await fetch(`${API}/bot${token()}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, reply_markup: markup }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    throw new Error(`Telegram sendMessage failed with ${res.status}`);
  }
}
