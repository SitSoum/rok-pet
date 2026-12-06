"use client";

import { formatDistance, PHNOM_PENH, type LatLng } from "@rokpet/core/shared/geo";
import { CaretLeft, MagnifyingGlass, MapPin } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { MapView } from "./MapView";
import { useLandmarkName, useLandmarkSearch, useNearestLandmark } from "./usePlaces";

// =========================
// PIN PICKER (full screen)
// =========================
// The pin stays in the middle; people move the map under it, or search a landmark (deck page 6, screen 2).
export function PinPickerDialog({
  open,
  onOpenChange,
  start,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  start: LatLng | null;
  onPick: (point: LatLng, near: { id: string; name: string } | null) => void;
}) {
  const t = useTranslations("form");
  const [center, setCenter] = useState<LatLng>(start ?? PHNOM_PENH);
  const [q, setQ] = useState("");
  const nearest = useNearestLandmark(center);
  const results = useLandmarkSearch(q);
  const nameOf = useLandmarkName();
  const near = nearest.data;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="flex h-dvh max-h-dvh w-full max-w-md flex-col gap-0 rounded-none p-0 sm:max-w-md">
        <DialogTitle className="sr-only">{t("pinMap")}</DialogTitle>

        {/* SEARCH */}
        <div className="relative flex items-center gap-1 bg-card px-2 py-2">
          <button type="button" onClick={() => onOpenChange(false)} aria-label="Back" className="grid size-11 place-items-center">
            <CaretLeft className="size-6" />
          </button>
          <div className="flex h-11 flex-1 items-center gap-2 rounded-full bg-muted px-3">
            <MagnifyingGlass className="size-4 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("searchPlace")} aria-label={t("searchPlace")} className="h-full min-w-0 flex-1 bg-transparent text-base outline-none" />
          </div>
          {results.data && results.data.length > 0 && q.length >= 2 && (
            <ul className="absolute inset-x-2 top-full z-20 max-h-64 overflow-y-auto rounded-lg border bg-card shadow-lg">
              {results.data.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-secondary"
                    onClick={() => {
                      setCenter({ lat: l.lat, lng: l.lng });
                      setQ("");
                    }}
                  >
                    <MapPin className="size-4 shrink-0 text-secondary-foreground" />
                    {nameOf(l)}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* MAP */}
        <MapView center={center} zoom={16} onMoveEnd={setCenter} className="flex-1">
          <span className="pointer-events-none absolute left-1/2 top-4 z-10 -translate-x-1/2 rounded-full bg-foreground/85 px-3 py-1.5 text-xs text-background">{t("moveMap")}</span>
          <MapPin className="pointer-events-none absolute left-1/2 top-1/2 z-10 size-10 -translate-x-1/2 -translate-y-full text-brand drop-shadow" weight="fill" />
        </MapView>

        {/* RESULT */}
        <div className="space-y-3 bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {near ? (
            <div>
              <p className="font-semibold">{t("near", { name: nameOf(near) })}</p>
              {near.distanceM != null && <p className="text-sm text-muted-foreground">{t("pinDistance", { distance: formatDistance(near.distanceM) })}</p>}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{center.lat.toFixed(5)}, {center.lng.toFixed(5)}</p>
          )}
          <Button size="cta" onClick={() => onPick(center, near ? { id: near.id, name: nameOf(near) } : null)}>
            {t("useThisPlace")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
