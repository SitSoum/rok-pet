"use client";

import { Marker } from "maplibre-gl";
import type { LatLng } from "@rokpet/core/shared/geo";
import { MapView } from "./MapView";

// =========================
// STATIC PIN MAP
// =========================
// Small read-only map with one pin and a soft circle of about 1 km (post page, check step).
export function StaticPinMap({ point, kind, className }: { point: LatLng; kind: "lost" | "found"; className?: string }) {
  return (
    <MapView
      center={point}
      zoom={14}
      interactive={false}
      className={className}
      onReady={(map) => {
        map.addSource("area", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "Point", coordinates: [point.lng, point.lat] } } });
        map.addLayer({
          id: "area",
          type: "circle",
          source: "area",
          paint: {
            // about 1 km across at zoom 14 in Phnom Penh
            "circle-radius": ["interpolate", ["exponential", 2], ["zoom"], 10, 4, 14, 60, 18, 960],
            "circle-color": kind === "lost" ? "#ff5000" : "#15803d",
            "circle-opacity": 0.15,
            "circle-stroke-color": kind === "lost" ? "#ff5000" : "#15803d",
            "circle-stroke-width": 1.5,
          },
        });
        const dot = document.createElement("div");
        dot.className = "size-4 rounded-full border-2 border-white shadow " + (kind === "lost" ? "bg-lost" : "bg-found");
        new Marker({ element: dot }).setLngLat([point.lng, point.lat]).addTo(map);
      }}
    />
  );
}
