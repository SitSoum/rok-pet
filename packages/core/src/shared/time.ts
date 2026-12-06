// Every time is stored in UTC. Show it in Phnom Penh time with a UTC+7 tag.
export const LOCAL_TIME_ZONE = 'Asia/Phnom_Penh';
export const LOCAL_TIME_TAG = 'UTC+7';

const dayTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: LOCAL_TIME_ZONE,
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

// "6 Dec, 8:00 am" in Phnom Penh time
export function formatLocal(date: Date): string {
  const parts = Object.fromEntries(dayTime.formatToParts(date).map((p) => [p.type, p.value]));
  return `${parts.day} ${parts.month}, ${parts.hour}:${parts.minute} ${String(parts.dayPeriod).toLowerCase()}`;
}

// "6 Dec, 8:00 am (UTC+7)"
export function formatLocalTagged(date: Date): string {
  return `${formatLocal(date)} (${LOCAL_TIME_TAG})`;
}

export function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * 3_600_000);
}

export function addDays(date: Date, days: number): Date {
  return addHours(date, days * 24);
}
