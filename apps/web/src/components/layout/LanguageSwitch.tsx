"use client";

import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setLocale } from "@/i18n/actions";
import { cn } from "@/lib/utils";

// =========================
// LANGUAGE SWITCH
// =========================
// ខ្មែរ | EN pill. Saves a cookie (and user.locale for emails), then reloads the page text.
export function LanguageSwitch({ className }: { className?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const [pending, start] = useTransition();

  const pick = (next: "en" | "km") =>
    start(async () => {
      await setLocale(next);
      router.refresh();
    });

  return (
    <div className={cn("inline-flex h-9 items-center rounded-full bg-card p-0.5 text-sm", pending && "opacity-60", className)} role="group" aria-label="Language">
      {(["km", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={locale === l}
          onClick={() => pick(l)}
          className={cn("h-8 min-w-11 rounded-full px-3 font-semibold", locale === l ? "bg-primary text-primary-foreground" : "text-secondary-foreground")}
        >
          {l === "km" ? "ខ្មែរ" : "EN"}
        </button>
      ))}
    </div>
  );
}
