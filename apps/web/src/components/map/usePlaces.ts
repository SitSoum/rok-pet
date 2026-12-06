"use client";

import type { LandmarkView } from "@rokpet/core/places/landmark.repo";
import type { LatLng } from "@rokpet/core/shared/geo";
import { useQuery } from "@tanstack/react-query";
import { useLocale } from "next-intl";
import { api } from "@/lib/api";

// =========================
// PLACE QUERIES
// =========================
export function useNearestLandmark(point: LatLng | null) {
  const lat = point ? point.lat.toFixed(4) : null;
  const lng = point ? point.lng.toFixed(4) : null;
  return useQuery({
    queryKey: ["places", "nearest", lat, lng],
    queryFn: () => api<{ landmark: LandmarkView | null }>(`/api/places/nearest?lat=${lat}&lng=${lng}`).then((r) => r.landmark),
    enabled: !!point,
    staleTime: Infinity,
  });
}

export function useLandmarkSearch(q: string) {
  return useQuery({
    queryKey: ["places", "search", q],
    queryFn: () => api<{ landmarks: LandmarkView[] }>(`/api/places/search?q=${encodeURIComponent(q)}`).then((r) => r.landmarks),
    enabled: q.trim().length >= 2,
    staleTime: 5 * 60_000,
  });
}

// Khmer name when the page is in Khmer and the place has one
export function useLandmarkName() {
  const locale = useLocale();
  return (l: Pick<LandmarkView, "nameEn" | "nameKm">) => (locale === "km" && l.nameKm ? l.nameKm : l.nameEn);
}
