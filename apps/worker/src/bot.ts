import { saveTelegramLink } from '@rokpet/core/accounts/telegramLink.repo';
import { normalizePhone } from '@rokpet/core/accounts/phone';
import { seenFromTelegram } from '@rokpet/core/matching/telegramAlert.service';
import { SEEN_DATA } from '@rokpet/core/matching/telegramAlert.text';
import { Bot, Keyboard } from 'grammy';

// =========================
// THE ROK PET TELEGRAM BOT
// =========================
// Links a phone number to a Telegram chat, so the phone check can send its code there, and match
// alerts can reach the owner. The "Seen" button under a match alert stops its reminders.
// A person taps "Share my phone number"; Telegram sends their own contact, which proves the number
// is theirs. Messages are in English and Khmer, since we don't know the person's language yet.
//
// Runs in the worker with long polling (no public address needed). Only one copy may run per token.

const SHARE = 'Share my phone number';

const say = {
  start:
    'Rok Pet: tap the button below to share your phone number. Then go back to Rok Pet and get your code.\n\n' +
    'Rok Pet៖ ចុចប៊ូតុងខាងក្រោម ដើម្បីចែករំលែកលេខទូរស័ព្ទរបស់អ្នក។ បន្ទាប់មកត្រឡប់ទៅ Rok Pet វិញ ដើម្បីទទួលលេខកូដ។',
  notYours:
    'Please share your own number with the button below, not someone else\'s contact.\n\n' +
    'សូមចែករំលែកលេខរបស់អ្នកផ្ទាល់ ដោយប្រើប៊ូតុងខាងក្រោម មិនមែនលេខរបស់អ្នកដទៃទេ។',
  unreadable:
    'We could not read this phone number. Please try again.\n\n' + 'យើងមិនអាចអានលេខទូរស័ព្ទនេះបានទេ។ សូមព្យាយាមម្តងទៀត។',
  linked:
    'Done. Go back to Rok Pet and tap "I shared my number". Your code will arrive here.\n\n' +
    'រួចរាល់។ ត្រឡប់ទៅ Rok Pet វិញ ហើយចុច "ខ្ញុំបានចែករំលែកលេខរួចហើយ"។ លេខកូដនឹងមកដល់ទីនេះ។',
};

export function startBot(token: string): Bot {
  const bot = new Bot(token);
  const shareKeyboard = new Keyboard().requestContact(SHARE).resized().oneTime();

  // groups and channels: say nothing
  const dm = bot.chatType('private');

  dm.command('start', (ctx) => ctx.reply(say.start, { reply_markup: shareKeyboard }));

  dm.on('message:contact', async (ctx) => {
    const contact = ctx.message.contact;
    // 1. only the person's own contact proves the number
    if (contact.user_id !== ctx.from.id) {
      await ctx.reply(say.notYours, { reply_markup: shareKeyboard });
      return;
    }
    // 2. Telegram sends the full number, with or without "+"; any country is fine
    const phone = normalizePhone(contact.phone_number.startsWith('+') ? contact.phone_number : `+${contact.phone_number}`);
    if (!phone) {
      await ctx.reply(say.unreadable, { reply_markup: { remove_keyboard: true } });
      return;
    }
    // 3. remember the chat for this number
    await saveTelegramLink(phone, String(ctx.chat.id));
    await ctx.reply(say.linked, { reply_markup: { remove_keyboard: true } });
  });

  // "Seen" under a match alert: every match counts as read, the reminders stop, the button goes
  bot.callbackQuery(SEEN_DATA, async (ctx) => {
    const chatId = ctx.chat?.id;
    const reply = chatId ? await seenFromTelegram(String(chatId)) : null;
    await ctx.answerCallbackQuery(reply ? { text: reply } : {});
    await ctx.editMessageReplyMarkup({ reply_markup: undefined }).catch(() => undefined);
  });

  // anything else: show the button again
  dm.on('message', (ctx) => ctx.reply(say.start, { reply_markup: shareKeyboard }));

  bot.catch((err) => console.error('[bot]', err.error));

  // not awaited: start() resolves only when the bot stops
  void bot.start({ onStart: (me) => console.log(`[bot] @${me.username} ready`) });
  return bot;
}
