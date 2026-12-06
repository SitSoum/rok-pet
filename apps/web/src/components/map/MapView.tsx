"use client";

import { Map as MlMapClass, NavigationControl, setWorkerUrl, type Map as MlMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";
import { PHNOM_PENH, type LatLng } from "@rokpet/core/shared/geo";
import { cn } from "@/lib/utils";

// =========================
// MAP VIEW
// =========================
// MapLibre with OpenFreeMap tiles: free, no key (deck page 18). Everything map-related
// builds on this: the place picker, the post page map and the Map tab.
export const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

// copied there by scripts/copy-maplibre-worker.ts (predev, prebuild)
setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

export function MapView({
  center = PHNOM_PENH,
  zoom = 14,
  interactive = true,
  onReady,
  onMoveEnd,
  className,
  children,
}: {
  center?: LatLng;
  zoom?: number;
  interactive?: boolean;
  onReady?: (map: MlMap) => void;
  onMoveEnd?: (center: LatLng) => void;
  className?: string;
  children?: React.ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MlMap | null>(null);
  const moveEnd = useRef(onMoveEnd);
  useEffect(() => {
    moveEnd.current = onMoveEnd;
  });

  // =========================
  // CREATE ONCE
  // =========================
  useEffect(() => {
    if (!box.current) return;
    const m = new MlMapClass({
      container: box.current,
      style: MAP_STYLE,
      center: [center.lng, center.lat],
      zoom,
      interactive,
      attributionControl: { compact: true },
    });
    if (interactive) m.addControl(new NavigationControl({ showCompass: false }), "top-right");
    m.on("moveend", () => {
      const c = m.getCenter();
      moveEnd.current?.({ lat: c.lat, lng: c.lng });
    });
    m.on("load", () => {
      // start the credit folded to its (i) button: on small maps the full line covers the pin
      box.current?.querySelector(".maplibregl-compact-show")?.classList.remove("maplibregl-compact-show");
      onReady?.(m);
    });
    map.current = m;
    return () => m.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // =========================
  // FOLLOW CENTER
  // =========================
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const c = m.getCenter();
    if (Math.abs(c.lat - center.lat) > 1e-5 || Math.abs(c.lng - center.lng) > 1e-5) m.jumpTo({ center: [center.lng, center.lat] });
  }, [center.lat, center.lng]);

  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {/* inline style: maplibre-gl.css sets .maplibregl-map to position: relative */}
      <div ref={box} style={{ position: "absolute", inset: 0 }} />
      {children}
    </div>
  );
}
