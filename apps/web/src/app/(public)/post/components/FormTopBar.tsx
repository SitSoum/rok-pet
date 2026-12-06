"use client";

import { CaretLeft } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";

// Orange bar for the client form. Back goes one step back (or leaves on step 1).
export function FormTopBar({ title, onBack }: { title: string; onBack: () => void }) {
  const t = useTranslations("common");
  return (
    <header className="sticky top-0 z-20 bg-primary px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-primary-foreground md:static md:bg-transparent md:px-0 md:pb-4 md:pt-0 md:text-foreground">
      <div className="flex min-h-11 items-center gap-1">
        <button type="button" onClick={onBack} aria-label={t("back")} className="-ml-1 grid size-11 place-items-center rounded-full hover:bg-white/10 md:hover:bg-muted">
          <CaretLeft className="size-6" />
        </button>
        <h1 className="truncate text-lg font-semibold md:text-2xl md:font-bold">{title}</h1>
      </div>
    </header>
  );
}
