"use server";

import { setUserLocale } from "@rokpet/core/accounts/user.repo";
import { cookies } from "next/headers";
import { getSession } from "@/lib/session";
import { isLocale, LOCALE_COOKIE } from "./locales";

// =========================
// SET LANGUAGE
// =========================
// 1. cookie for the pages  2. user.locale for emails, when signed in
export async function setLocale(locale: string) {
  if (!isLocale(locale)) return;
  (await cookies()).set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });

  const session = await getSession();
  if (session) {
    await setUserLocale(session.user.id, locale);
  }
}
