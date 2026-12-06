import { landmarkInput } from "@rokpet/core/admin/admin.rules";
import { saveLandmarkAdmin } from "@rokpet/core/admin/admin.service";
import { readJson, route } from "@/lib/route";

// POST /api/admin/landmarks { nameEn, nameKm?, kind, lat, lng } -> { id }   (staff; logged)
export const POST = route("staff", async ({ req, viewer }) => {
  const input = await readJson(req, landmarkInput);
  return { id: await saveLandmarkAdmin(viewer, input) };
});
