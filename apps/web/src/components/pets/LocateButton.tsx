"use client";

import { GpsFix } from "@phosphor-icons/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { alertError } from "@/lib/alert";

// =========================
// LOCATE BUTTON
// =========================
// Asks the browser for the location once, then puts it in the URL (?lat=&lng=).
// Without it, lists measure from central Phnom Penh.
export function LocateButton() {
  const t = useTranslations();
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [busy, setBusy] = useState(false);
  const located = params.has("lat");

  const locate = () => {
    if (!navigator.geolocation) return alertError(t("form.locationDenied"));
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const next = new URLSearchParams(params);
        next.set("lat", coords.latitude.toFixed(5));
        next.set("lng", coords.longitude.toFixed(5));
        router.replace(`${path}?${next}`);
        setBusy(false);
      },
      () => {
        alertError(t("form.locationDenied"));
        setBusy(false);
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  };

  return (
    <button type="button" onClick={locate} disabled={busy} className="flex min-h-11 items-center gap-1.5 text-sm text-secondary-foreground disabled:opacity-60">
      <GpsFix className="size-4" />
      {busy ? t("form.locating") : located ? t("home.nearYou") : t("home.useMyLocation")}
    </button>
  );
}
