import { nearestLandmark } from "@rokpet/core/places/landmark.repo";
import { z } from "zod";
import { route } from "@/lib/route";

// GET /api/places/nearest?lat=&lng= -> the closest landmark within 1.5 km, or null
const query = z.object({ lat: z.coerce.number(), lng: z.coerce.number() });

export const GET = route("public", async ({ req }) => {
  const { lat, lng } = query.parse(Object.fromEntries(new URL(req.url).searchParams));
  return { landmark: await nearestLandmark(lat, lng) };
});
