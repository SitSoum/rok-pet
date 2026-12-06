// Points are WGS84. Phnom Penh is the default centre when the browser gives no location.
export type LatLng = { lat: number; lng: number };

export const PHNOM_PENH: LatLng = { lat: 11.5564, lng: 104.9282 };

// Cambodia, with a little room around the border
export const CAMBODIA_BOUNDS = { minLat: 9.5, maxLat: 15, minLng: 102, maxLng: 108 };

export function inCambodia({ lat, lng }: LatLng): boolean {
  const b = CAMBODIA_BOUNDS;
  return lat >= b.minLat && lat <= b.maxLat && lng >= b.minLng && lng <= b.maxLng;
}

// "1.2 km" or "300 m"
export function formatDistance(metres: number): string {
  if (metres < 1000) return `${Math.max(50, Math.round(metres / 50) * 50)} m`;
  return `${(metres / 1000).toFixed(metres < 10_000 ? 1 : 0)} km`;
}

// Reads "11.5702, 104.8897" or a Google / OpenStreetMap link with the numbers in it (GPS collar apps)
export function parseLatLng(text: string): LatLng | null {
  const match = text.match(/(-?\d{1,2}\.\d{3,})\s*[,/ ]\s*(-?\d{2,3}\.\d{3,})/);
  if (!match) return null;
  const point = { lat: Number(match[1]), lng: Number(match[2]) };
  return inCambodia(point) ? point : null;
}
