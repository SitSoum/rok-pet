import { mapPins } from "@rokpet/core/posts/post.service";
import { PHNOM_PENH } from "@rokpet/core/shared/geo";
import { z } from "zod";
import { route } from "@/lib/route";

// GET /api/posts/map?lat=&lng= -> public pins within 10 km
const query = z.object({ lat: z.coerce.number().default(PHNOM_PENH.lat), lng: z.coerce.number().default(PHNOM_PENH.lng) });

export const GET = route("public", async ({ req }) => {
  const centre = query.parse(Object.fromEntries(new URL(req.url).searchParams));
  return { pins: await mapPins(centre) };
});
