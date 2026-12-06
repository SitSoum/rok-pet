import { searchLandmarks } from "@rokpet/core/places/landmark.repo";
import { z } from "zod";
import { route } from "@/lib/route";

// GET /api/places/search?q=toul -> up to 8 landmarks by English or Khmer name
const query = z.object({ q: z.string().trim().min(2).max(60) });

export const GET = route("public", async ({ req }) => {
  const { q } = query.parse(Object.fromEntries(new URL(req.url).searchParams));
  return { landmarks: await searchLandmarks(q) };
});
