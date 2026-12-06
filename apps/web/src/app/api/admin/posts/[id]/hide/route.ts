import { hideInput } from "@rokpet/core/admin/admin.rules";
import { hidePost } from "@rokpet/core/admin/admin.service";
import { readJson, route } from "@/lib/route";

// POST /api/admin/posts/:id/hide { reason }   (staff; logged)
export const POST = route<{ id: string }>("staff", async ({ req, params, viewer }) => {
  const { reason } = await readJson(req, hideInput);
  await hidePost(viewer, params.id, reason);
});
