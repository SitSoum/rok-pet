import type { Locale } from '../alerts/emails';

// =========================
// TELEGRAM MATCH ALERT TEXT
// =========================
// One message for every match found close together, in the owner's language. The names are
// their lost pets that have a new possible match ("your pet" when a post has no name).

export const SEEN_DATA = 'seen';

function list(names: string[], locale: Locale): string {
  const unique = [...new Set(names)];
  if (locale === 'km') return unique.join(' និង ');
  return unique.length <= 1 ? (unique[0] ?? '') : `${unique.slice(0, -1).join(', ')} and ${unique.at(-1)}`;
}

export function telegramAlertText(o: { count: number; names: string[]; reminder: boolean; link: string; locale: Locale }) {
  const names = list(o.names, o.locale);
  if (o.locale === 'km') {
    const text = o.reminder
      ? `Rok Pet រំលឹក៖ សត្វដែលគេរកឃើញ ${o.count} ដែលអាចជា ${names} កំពុងរង់ចាំអ្នកពិនិត្យ។`
      : `Rok Pet៖ សត្វដែលគេរកឃើញ ${o.count} អាចជា ${names}។ សូមពិនិត្យរូបថត។`;
    return { text: `${text}\n${o.link}`, seenButton: 'បានឃើញហើយ' };
  }
  const pets = o.count === 1 ? 'found pet' : 'found pets';
  const text = o.reminder
    ? `Rok Pet reminder: ${o.count} ${pets} that might be ${names} ${o.count === 1 ? 'is' : 'are'} still waiting for you.`
    : `Rok Pet: ${o.count} ${pets} might be ${names}. Check the photos.`;
  return { text: `${text}\n${o.link}`, seenButton: 'Seen' };
}

export function seenReply(locale: Locale): string {
  return locale === 'km' ? 'អរគុណ។ យើងនឹងមិនរំលឹកអំពីការផ្គូផ្គងទាំងនេះទៀតទេ។' : 'Thanks. No more reminders about these matches.';
}
