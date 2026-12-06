// Where to go after sign-in or the phone check. Only a path on this site: "/post/lost" is fine;
// "//evil.com", "/\evil.com", "https://..." and "javascript:..." all fall back.
export function safeNext(next: unknown, fallback: string): string {
  if (typeof next !== "string" || next.length > 300) return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  // no control characters or backslashes anywhere (browsers read "\" as "/")
  if (/[\u0000-\u001f\u007f\\]/.test(next)) return fallback;
  return next;
}
