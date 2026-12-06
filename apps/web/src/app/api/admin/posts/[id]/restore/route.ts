import { restoreInput } from "@rokpet/core/admin/admin.rules";
import { restorePost } from "@rokpet/core/admin/admin.service";
import { readJson, route } from "@/lib/route";

// POST /api/admin/posts/:id/restore { reason }   (staff; logged)
export const POST = route<{ id: string }>("staff", async ({ req, params, viewer }) => {
  const { reason } = await readJson(req, restoreInput);
  await restorePost(viewer, params.id, reason);
});
