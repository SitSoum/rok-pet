import { sendTelegramMatches, type TelegramMatchesJob } from '@rokpet/core/matching/telegramAlert.service';

// One Telegram message for the matches found close together, or a reminder while they are unread
export async function telegramMatches(data: TelegramMatchesJob) {
  await sendTelegramMatches(data);
}
