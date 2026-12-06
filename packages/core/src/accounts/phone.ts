// Cambodian phone numbers.
// Stored as +855XXXXXXXX(X). Shown as 012 345 678. Masked for staff as 012 *** 678.

const KH = '+855';

// =========================
// NORMALIZE
// =========================
// "012 345 678", "+855 12 345 678" and "85512345678" all become "+85512345678".
// Returns null when it is not a Cambodian number.
export function normalizeKhPhone(input: string): string | null {
  const digits = input.replace(/[\s\-().]/g, '');
  let rest: string;
  if (digits.startsWith('+855')) rest = digits.slice(4);
  else if (digits.startsWith('855')) rest = digits.slice(3);
  else if (digits.startsWith('0')) rest = digits.slice(1);
  else return null;
  if (rest.startsWith('0')) rest = rest.slice(1);
  return /^[1-9]\d{7,8}$/.test(rest) ? KH + rest : null;
}

export function isKhPhone(phone: string): boolean {
  return /^\+855[1-9]\d{7,8}$/.test(phone);
}

// =========================
// DISPLAY
// =========================
// "+85512345678" -> "012 345 678", "+855123456789" -> "012 345 6789"
export function formatKhPhone(phone: string): string {
  const local = '0' + phone.slice(KH.length);
  return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}

// Staff see "012 *** 678" until they press Show (and that press is logged)
export function maskKhPhone(phone: string): string {
  const local = '0' + phone.slice(KH.length);
  return `${local.slice(0, 3)} *** ${local.slice(-3)}`;
}

// =========================
// TEXT FIELDS
// =========================
// Free-text fields reject phone numbers, so a scammer cannot slip one into a report.
// Catches 8 or more digits in a row, allowing spaces, dots and dashes between them.
export function containsPhoneNumber(text: string): boolean {
  return /(?:\+?\d[\s.\-]?){8,}/.test(text);
}
