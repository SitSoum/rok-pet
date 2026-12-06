import { landmarkInput } from "@rokpet/core/admin/admin.rules";
import { saveLandmarkAdmin } from "@rokpet/core/admin/admin.service";
import { readJson, route } from "@/lib/route";

// POST /api/admin/landmarks/:id { nameEn, nameKm?, kind, lat, lng }   (staff; logged)
export const POST = route<{ id: string }>("staff", async ({ req, params, viewer }) => {
  const input = await readJson(req, landmarkInput);
  await saveLandmarkAdmin(viewer, input, params.id);
});
