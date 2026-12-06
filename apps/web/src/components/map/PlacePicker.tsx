"use client";

import { parseLatLng, type LatLng } from "@rokpet/core/shared/geo";
import { Crosshair, MapPin, Satellite } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Field, bigInput } from "@/components/form/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { PinPickerDialog } from "./PinPickerDialog";
import { StaticPinMap } from "./StaticPinMap";
import { api } from "@/lib/api";
import type { LandmarkView } from "@rokpet/core/places/landmark.repo";

// =========================
// PLACE PICKER
// =========================
// Step 3 of both forms: a pin on a big map, where I am now, or a GPS collar app (deck page 6).
// Fills "Near Toul Kork market" from the closest landmark; people can edit the words.
export type PlaceValue = {
  point: LatLng | null;
  placeText: string;
  landmarkId: string | null;
  fromGpsCollar: boolean;
};

export function PlacePicker({
  value,
  onChange,
  kind,
  question,
  errors = {},
}: {
  value: PlaceValue;
  onChange: (v: PlaceValue) => void;
  kind: "lost" | "found";
  question: string;
  errors?: { place?: string; placeText?: string };
}) {
  const t = useTranslations("form");
  const [pinOpen, setPinOpen] = useState(false);
  const [gpsOpen, setGpsOpen] = useState(false);
  const [gpsText, setGpsText] = useState("");
  const [locating, setLocating] = useState(false);
  const gpsPoint = parseLatLng(gpsText);

  // =========================
  // SET POINT
  // =========================
  // Fill the words from the closest landmark, unless the person already typed their own.
  const setPoint = async (point: LatLng, fromGpsCollar: boolean, near?: { id: string; name: string } | null) => {
    let landmark = near;
    if (landmark === undefined) {
      const res = await api<{ landmark: LandmarkView | null }>(`/api/places/nearest?lat=${point.lat}&lng=${point.lng}`).catch(() => ({ landmark: null }));
      landmark = res.landmark ? { id: res.landmark.id, name: res.landmark.nameEn } : null;
    }
    const autoText = landmark ? t("near", { name: landmark.name }) : "";
    const keepTyped = value.placeText && !value.landmarkId;
    onChange({ point, fromGpsCollar, landmarkId: landmark?.id ?? null, placeText: keepTyped ? value.placeText : autoText || value.placeText });
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) return toast.error(t("locationDenied"));
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        await setPoint({ lat: coords.latitude, lng: coords.longitude }, false);
        setLocating(false);
      },
      () => {
        setLocating(false);
        toast.error(t("locationDenied"));
      },
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  };

  const options = [
    { key: "pin", icon: MapPin, title: t("pinMap"), help: t("pinMapHelp"), onClick: () => setPinOpen(true) },
    { key: "me", icon: Crosshair, title: locating ? t("locating") : t("myLocation"), help: t("myLocationHelp"), onClick: useMyLocation },
    { key: "gps", icon: Satellite, title: t("gps"), help: t("gpsHelp"), onClick: () => setGpsOpen(true) },
  ];

  return (
    <section className="space-y-4">
      {/* CHOSEN PLACE */}
      {value.point ? (
        <div className="overflow-hidden rounded-xl border bg-card">
          <StaticPinMap key={`${value.point.lat},${value.point.lng}`} point={value.point} kind={kind} className="h-40" />
          <div className="flex items-center justify-between gap-2 p-2">
            {value.fromGpsCollar && <span className="rounded-full bg-found px-2.5 py-1 text-xs font-semibold text-white">{t("fromGpsCollar")}</span>}
            <Button variant="brandOutline" className="ml-auto h-10 rounded-full" onClick={() => setPinOpen(true)}>
              {t("changeOnMap")}
            </Button>
          </div>
        </div>
      ) : (
        /* THREE WAYS */
        <div className="space-y-2">
          <p className="font-semibold">{question}</p>
          {options.map(({ key, icon: Icon, title, help, onClick }) => (
            <button
              key={key}
              type="button"
              onClick={onClick}
              className={cn("flex min-h-16 w-full items-center gap-3 rounded-xl border bg-card px-3 text-left hover:border-primary", key === "pin" && "border-primary")}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-muted-foreground">{help}</span>
              </span>
            </button>
          ))}
          {errors.place && <p className="text-sm text-destructive" role="alert">{errors.place}</p>}
        </div>
      )}

      {/* WORDS */}
      <Field id="placeText" label={t("placeWords")} help={value.landmarkId ? t("nearestPicked") : undefined} error={errors.placeText}>
        <Input
          id="placeText"
          value={value.placeText}
          placeholder={t("placeHint")}
          maxLength={120}
          aria-invalid={!!errors.placeText || undefined}
          onChange={(e) => onChange({ ...value, placeText: e.target.value, landmarkId: null })}
          className={bigInput}
        />
      </Field>

      {/* PIN DIALOG */}
      <PinPickerDialog
        open={pinOpen}
        onOpenChange={setPinOpen}
        start={value.point}
        onPick={(point, near) => {
          setPinOpen(false);
          void setPoint(point, false, near);
        }}
      />

      {/* GPS COLLAR SHEET */}
      <Sheet open={gpsOpen} onOpenChange={setGpsOpen}>
        <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-2xl">
          <SheetHeader>
            <SheetTitle>{t("gps")}</SheetTitle>
            <p className="text-sm text-muted-foreground">{t("gpsPasteHelp")}</p>
          </SheetHeader>
          <div className="space-y-3 px-4 pb-4">
            <Field id="gps" label={t("gpsPaste")} error={gpsText && !gpsPoint ? t("gpsBad") : undefined}>
              <Textarea id="gps" value={gpsText} onChange={(e) => setGpsText(e.target.value)} rows={3} placeholder="https://maps.google.com/?q=11.5702,104.8897" className="text-base" />
            </Field>
            {gpsPoint && (
              <p className="text-sm text-found">
                {t("gpsFound")} {gpsPoint.lat.toFixed(4)}, {gpsPoint.lng.toFixed(4)}
              </p>
            )}
            <Button
              size="cta"
              disabled={!gpsPoint}
              onClick={() => {
                if (!gpsPoint) return;
                setGpsOpen(false);
                void setPoint(gpsPoint, true);
              }}
            >
              {t("showOnMap")}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
}
