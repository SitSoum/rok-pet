"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { bigInput } from "./Field";

// =========================
// TIME FIELD
// =========================
// The picker works in Phnom Penh time and shows the UTC+7 tag; the value is a real Date (UTC).
const PP_OFFSET_MIN = 7 * 60;

function toLocalInput(date: Date): string {
  const local = new Date(date.getTime() + PP_OFFSET_MIN * 60_000);
  return local.toISOString().slice(0, 16);
}

function fromLocalInput(value: string): Date {
  return new Date(new Date(`${value}:00Z`).getTime() - PP_OFFSET_MIN * 60_000);
}

export function TimeField({ id, value, onChange, invalid }: { id: string; value: Date; onChange: (d: Date) => void; invalid?: boolean }) {
  const t = useTranslations("common");
  return (
    <div className="relative">
      <Input
        id={id}
        type="datetime-local"
        value={toLocalInput(value)}
        max={toLocalInput(new Date())}
        aria-invalid={invalid || undefined}
        aria-describedby={`${id}-msg`}
        onChange={(e) => e.target.value && onChange(fromLocalInput(e.target.value))}
        className={cn(bigInput, "pr-16")}
      />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{t("utc7")}</span>
    </div>
  );
}
