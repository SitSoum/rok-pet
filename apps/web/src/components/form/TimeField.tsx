"use client";

import { useTranslations } from "next-intl";
import { TextField } from "./TextField";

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

export function TimeField({ id, label, error, value, onChange }: { id: string; label: string; error?: string; value: Date; onChange: (d: Date) => void }) {
  const t = useTranslations("common");
  return (
    <TextField
      id={id}
      label={label}
      error={error}
      type="datetime-local"
      suffix={t("utc7")}
      value={toLocalInput(value)}
      max={toLocalInput(new Date())}
      onChange={(e) => e.target.value && onChange(fromLocalInput(e.target.value))}
    />
  );
}
