"use client";

import type { AlertItem } from "@rokpet/core/matching/match.service";
import { formatDistance } from "@rokpet/core/shared/geo";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { alertError, alertSuccess } from "@/lib/alert";
import { PetPhoto } from "@/components/pets/PetPhoto";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useErrorText } from "@/lib/errorText";

// =========================
// ALERT CARD
// =========================
// The found photo beside my own, how alike they are (a word, never a score), how far, when.
// Opening the report marks it checked; "Not mine" drops it from the list.
export function AlertCard({ alert }: { alert: AlertItem }) {
  const t = useTranslations("alerts");
  const tPet = useTranslations("pet");
  const tClaim = useTranslations("claim");
  const format = useFormatter();
  const router = useRouter();
  const errorText = useErrorText();
  const [busy, setBusy] = useState(false);
  const name = alert.lost.name ?? t("yourPet");
  const mineLabel = alert.lost.name ? t("yours", { name }) : tClaim("yourPost");

  const mark = (status: "checked" | "not_mine") => api(`/api/matches/${alert.matchId}`, { method: "POST", json: { status } });

  const notMine = async () => {
    setBusy(true);
    try {
      await mark("not_mine");
      alertSuccess(t("markedNotMine"));
      router.refresh();
    } catch (err) {
      alertError(errorText(err));
      setBusy(false);
    }
  };

  const facts = [
    alert.likeness && t(alert.likeness),
    tPet(alert.found.petType).toLowerCase(),
    t("away", { distance: formatDistance(alert.distanceM) }),
  ].filter(Boolean);

  return (
    <article className="overflow-hidden rounded-xl bg-card shadow-xs">
      {/* PHOTOS */}
      <Link
        href={`/posts/${alert.found.id}`}
        onClick={() => {
          if (alert.status === "new") void mark("checked").catch(() => undefined);
        }}
        className="grid grid-cols-2 gap-0.5"
      >
        <figure className="relative">
          <PetPhoto src={alert.found.photoUrl} alt={t("foundPhoto")} petType={alert.found.petType} className="aspect-square" />
          <figcaption className="absolute bottom-1.5 left-1.5 rounded-full bg-black/65 px-2 py-0.5 text-xs text-white">{t("foundPhoto")}</figcaption>
          {alert.status === "new" && <span className="absolute left-1.5 top-1.5 rounded-full bg-lost px-2 py-0.5 text-xs font-semibold text-white">{t("newBadge")}</span>}
        </figure>
        <figure className="relative">
          <PetPhoto src={alert.lost.photoUrl} alt={name} petType={alert.found.petType} className="aspect-square" />
          <figcaption className="absolute bottom-1.5 left-1.5 max-w-[90%] truncate rounded-full bg-black/65 px-2 py-0.5 text-xs text-white">{mineLabel}</figcaption>
        </figure>
      </Link>

      {/* DETAILS */}
      <div className="space-y-0.5 px-3 pt-2.5">
        <p className="text-sm font-semibold">{facts.join(", ")}</p>
        <p className="truncate text-xs text-muted-foreground">
          {alert.found.placeText}, {format.relativeTime(new Date(alert.found.seenAt))}
        </p>
      </div>

      {/* ACTIONS */}
      <div className="flex gap-2 p-3">
        {alert.claim && alert.claim.status !== "expired" ? (
          <Button asChild variant="brandOutline" className="h-11 flex-1 rounded-full">
            <Link href={`/claims/${alert.claim.id}`}>{t("seeClaim")}</Link>
          </Button>
        ) : (
          <>
            <Button variant="outline" className="h-11 flex-1 rounded-full" disabled={busy} onClick={notMine}>
              {t("notMine")}
            </Button>
            <Button asChild className="h-11 flex-1 rounded-full">
              <Link href={`/claims/new?match=${alert.matchId}`}>{t("thisIsMine")}</Link>
            </Button>
          </>
        )}
      </div>
    </article>
  );
}
