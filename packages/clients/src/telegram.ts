// Telegram Bot API: only what the phone check needs.

const API = 'https://api.telegram.org';

function token(): string {
  const value = process.env.TELEGRAM_BOT_TOKEN;
  if (!value) throw new Error('TELEGRAM_BOT_TOKEN is not set');
  return value;
}

// =========================
// SEND MESSAGE
// =========================
// Telegram answers 403 when the person blocked the bot.
export async function sendTelegramMessage(chatId: string, text: string): Promise<void> {
  const res = await fetch(`${API}/bot${token()}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    throw new Error(`Telegram sendMessage failed with ${res.status}`);
  }
}
