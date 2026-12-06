"use client";

import type { SavedSearchView } from "@rokpet/core/alerts/savedSearch.service";
import { Trash } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { alertError } from "@/lib/alert";
import { filterWords } from "@/components/alerts/filterWords";
import { Switch } from "@/components/ui/switch";
import { api } from "@/lib/api";
import { useErrorText } from "@/lib/errorText";

// One saved search: what it looks for, the email switch, last email, when it stops, delete
export function SavedRow({ search }: { search: SavedSearchView }) {
  const t = useTranslations();
  const format = useFormatter();
  const router = useRouter();
  const errorText = useErrorText();
  const [on, setOn] = useState(search.alertsOn && search.active);
  const day = (iso: string) => format.dateTime(new Date(iso), { day: "numeric", month: "short" });

  const toggle = async (next: boolean) => {
    setOn(next);
    try {
      await api(`/api/saved-searches/${search.id}`, { method: "POST", json: { alertsOn: next } });
      router.refresh();
    } catch (err) {
      setOn(!next);
      alertError(errorText(err));
    }
  };

  const remove = async () => {
    try {
      await api(`/api/saved-searches/${search.id}`, { method: "DELETE" });
      router.refresh();
    } catch (err) {
      alertError(errorText(err));
    }
  };

  return (
    <article className="space-y-2 rounded-xl bg-card p-3 shadow-xs">
      <p className="font-semibold">{filterWords(search.filters, t as never, { withinKm: search.withinKm, byPhoto: search.byPhoto })}</p>
      <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
        {t("saved.emailMe")}
        <Switch checked={on} onCheckedChange={toggle} />
      </label>
      <p className="text-xs text-muted-foreground">
        {search.lastEmailedAt ? t("saved.lastEmail", { date: day(search.lastEmailedAt) }) : t("saved.noEmailYet")}
        {on && <span className="block">{t("saved.activeUntil", { date: day(search.activeUntil) })}</span>}
      </p>
      <button type="button" onClick={remove} className="flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground">
        <Trash className="size-4" />
        {t("saved.delete")}
      </button>
    </article>
  );
}
