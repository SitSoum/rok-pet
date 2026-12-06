"use client";

import type { PostCard as Card } from "@rokpet/core/posts/post.view";
import { formatDistance, PHNOM_PENH, type LatLng } from "@rokpet/core/shared/geo";
import { useQuery } from "@tanstack/react-query";
import { Marker as MlMarker, type Map as MlMap, type Marker } from "maplibre-gl";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { Chip } from "@/components/form/ChipGroup";
import { MapView } from "@/components/map/MapView";
import { KindBadge } from "@/components/pets/Badges";
import { PetPhoto } from "@/components/pets/PetPhoto";
import { petTitle } from "@/components/pets/petTitle";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

type Pin = Card & LatLng;
type Filter = "all" | "lost" | "found" | "week";

// =========================
// MAP SCREEN
// =========================
// Lost: red circle with "?". Found: green square with a tick. Tap a pin for a small card.
export function MapScreen() {
  const t = useTranslations();
  const [map, setMap] = useState<MlMap | null>(null);
  const [centre, setCentre] = useState<LatLng>(PHNOM_PENH);
  const [filter, setFilter] = useState<Filter>("all");
  const [picked, setPicked] = useState<Pin | null>(null);
  const markers = useRef<Marker[]>([]);

  const { data } = useQuery({
    queryKey: ["map", centre.lat.toFixed(2), centre.lng.toFixed(2)],
    queryFn: () => api<{ pins: Pin[] }>(`/api/posts/map?lat=${centre.lat}&lng=${centre.lng}`).then((r) => r.pins),
  });

  // the clock is read once, when the map opens
  const [weekAgo] = useState(() => Date.now() - 7 * 86_400_000);
  const pins = useMemo(() => {
    return (data ?? []).filter((p) => (filter === "all" ? true : filter === "week" ? new Date(p.seenAt).getTime() > weekAgo : p.kind === filter));
  }, [data, filter, weekAgo]);

  // =========================
  // MARKERS
  // =========================
  useEffect(() => {
    if (!map) return;
    markers.current.forEach((m) => m.remove());
    markers.current = pins.map((p) => {
      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", `${t(`pet.${p.kind}`)}: ${petTitle(p, t as never)}`);
      el.className =
        "grid size-9 place-items-center border-2 border-white text-base font-bold text-white shadow-md " + (p.kind === "lost" ? "rounded-full bg-lost" : "rounded-md bg-found");
      el.textContent = p.kind === "lost" ? "?" : "✓";
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        setPicked(p);
      });
      return new MlMarker({ element: el }).setLngLat([p.lng, p.lat]).addTo(map);
    });
  }, [map, pins, t]);

  // As tall as the map (the screen minus the bottom tabs on a phone), so the picked-pin card
  // sits on the map and never under the tabs
  return (
    <div className="relative h-[calc(100dvh-5rem)] md:h-dvh">
      {/* FILTERS */}
      <div className="absolute inset-x-0 top-0 z-10 flex gap-2 overflow-x-auto bg-primary px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:inset-x-auto md:left-4 md:top-4 md:bg-transparent md:p-0 md:drop-shadow-md">
        {(["all", "lost", "found", "week"] as const).map((f) => (
          <Chip key={f} pressed={filter === f} onClick={() => setFilter(f)}>
            {t(`map.${f}`)}
          </Chip>
        ))}
      </div>

      {/* MAP */}
      <MapView center={centre} zoom={13} onReady={setMap} onMoveEnd={setCentre} className="h-[calc(100dvh-5rem)] md:h-dvh">
        <span className="absolute bottom-3 right-3 z-10 rounded-full bg-card px-3 py-1.5 text-xs font-semibold shadow">{t("map.here", { count: pins.length })}</span>
      </MapView>

      {/* PICKED PIN */}
      {picked && (
        <div className="absolute inset-x-3 bottom-4 z-20 rounded-xl bg-card p-3 shadow-lg md:inset-x-auto md:bottom-6 md:left-4 md:w-96">
          <button type="button" onClick={() => setPicked(null)} className="absolute right-1 top-1 grid size-11 place-items-center text-muted-foreground" aria-label={t("common.close")}>
            ✕
          </button>
          <div className="flex gap-3">
            <PetPhoto src={picked.photoUrl} alt={petTitle(picked, t as never)} petType={picked.petType} className="size-24 shrink-0 rounded-lg" />
            <div className="min-w-0 space-y-1 pr-8">
              <KindBadge kind={picked.kind} />
              <p className="line-clamp-2 text-sm font-semibold">{petTitle(picked, t as never)}</p>
              <p className="truncate text-xs text-muted-foreground">{picked.placeText}</p>
              {picked.distanceM != null && <p className="text-xs text-muted-foreground">{formatDistance(picked.distanceM)}</p>}
            </div>
          </div>
          <Button asChild size="cta" className="mt-3">
            <Link href={`/posts/${picked.id}`}>{t("map.seeDetails")}</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
