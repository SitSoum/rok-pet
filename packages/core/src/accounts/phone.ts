import {
  getCountries,
  getCountryCallingCode,
  getExampleNumber,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js/mobile';
import examples from 'libphonenumber-js/mobile/examples';

// Mobile phone numbers from any country (Telegram numbers are mobiles). Cambodia is the default.
// Stored as E.164: "+85512345678". Cambodian numbers show the local way ("012 345 678"),
// others the international way ("+66 81 234 5678"). Staff see them masked until they press Show.

export type { CountryCode };
export const DEFAULT_COUNTRY: CountryCode = 'KH';

// =========================
// COUNTRIES
// =========================
export type Country = { code: CountryCode; dial: string };

// Every country the library knows, with its calling code ("KH" -> "855")
export const COUNTRIES: Country[] = getCountries().map((code) => ({ code, dial: getCountryCallingCode(code) }));

// What a number looks like there, for the placeholder ("012 345 678" in Cambodia)
export function examplePhone(country: CountryCode): string {
  return getExampleNumber(country, examples)?.formatNational() ?? '';
}

// =========================
// NORMALIZE
// =========================
// Reads what a person typed, using the picked country unless they typed "+code" themselves.
// "012 345 678", "+855 12 345 678", "+855 012 345 678" and "855 12 345 678" all become "+85512345678".
// Returns null when it is not a real mobile number.
export function normalizePhone(input: string, country: CountryCode = DEFAULT_COUNTRY): string | null {
  const text = input.trim();
  if (!/\d/.test(text)) return null;
  const dial = getCountryCallingCode(country);
  const digits = text.replace(/[^\d+]/g, '');
  const tries = [
    text,
    // "+855 012 ...": the local 0 kept after the country code
    digits.replace(/^(\+\d{1,3}?)0(\d{6,})$/, (_m, cc: string, rest: string) => cc + rest),
    // "855 12 ...": the country code without its "+"
    digits.startsWith(dial) ? `+${digits}` : '',
  ];
  for (const attempt of tries) {
    if (!attempt) continue;
    const parsed = parsePhoneNumberFromString(attempt, country);
    if (parsed?.isValid()) return parsed.number;
  }
  return null;
}

// The country of a typed "+code" number, so the picker can follow what was pasted
export function countryOf(input: string): CountryCode | null {
  if (!input.trim().startsWith('+')) return null;
  return parsePhoneNumberFromString(input)?.country ?? null;
}

export function isPhone(phone: string): boolean {
  return phone.startsWith('+') && !!parsePhoneNumberFromString(phone)?.isValid();
}

// =========================
// DISPLAY
// =========================
// "+85512345678" -> "012 345 678"; "+66812345678" -> "+66 81 234 5678"
export function formatPhone(phone: string): string {
  const parsed = parsePhoneNumberFromString(phone);
  if (!parsed) return phone;
  return parsed.country === DEFAULT_COUNTRY ? parsed.formatNational() : parsed.formatInternational();
}

// Staff and claim screens: "012 *** 678" or "+66 *** 678"
export function maskPhone(phone: string): string {
  const parsed = parsePhoneNumberFromString(phone);
  const last = phone.slice(-3);
  if (parsed?.country === DEFAULT_COUNTRY) return `${parsed.formatNational().split(' ')[0]} *** ${last}`;
  return `+${parsed?.countryCallingCode ?? ''} *** ${last}`;
}

// =========================
// TEXT FIELDS
// =========================
// Free-text fields reject phone numbers, so a scammer cannot slip one into a report.
// Catches 8 or more digits in a row, allowing spaces, dots and dashes between them.
export function containsPhoneNumber(text: string): boolean {
  return /(?:\+?\d[\s.\-]?){8,}/.test(text);
}
