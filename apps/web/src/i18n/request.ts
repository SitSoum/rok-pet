import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE } from "./locales";

// =========================
// LANGUAGE FOR THIS REQUEST
// =========================
// From the "locale" cookie (set by the language switch), else English.
export default getRequestConfig(async () => {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = saved && isLocale(saved) ? saved : DEFAULT_LOCALE;

  return {
    locale,
    timeZone: "Asia/Phnom_Penh",
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
