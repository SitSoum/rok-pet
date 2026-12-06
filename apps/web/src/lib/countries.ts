import { COUNTRIES, DEFAULT_COUNTRY, type CountryCode } from "@rokpet/core/accounts/phone";

// Country names for the phone field, made on the server: many phone browsers have no Khmer
// country names, and building them here also keeps the server and browser text the same.
export type CountryOption = { code: CountryCode; dial: string; name: string; english: string };

// In the site's language, Cambodia first, then A to Z. English names stay searchable on the Khmer site.
export function countryOptions(locale: string): CountryOption[] {
  const local = new Intl.DisplayNames([locale], { type: "region" });
  const english = new Intl.DisplayNames(["en"], { type: "region" });
  const list = COUNTRIES.map((c) => ({ ...c, name: local.of(c.code) ?? c.code, english: english.of(c.code) ?? c.code }));
  return list.sort((a, b) => (a.code === DEFAULT_COUNTRY ? -1 : b.code === DEFAULT_COUNTRY ? 1 : a.name.localeCompare(b.name, locale)));
}
