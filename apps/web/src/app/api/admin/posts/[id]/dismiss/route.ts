import { dismissInput } from "@rokpet/core/admin/admin.rules";
import { dismissReports } from "@rokpet/core/admin/admin.service";
import { readJson, route } from "@/lib/route";

// POST /api/admin/posts/:id/dismiss { reason? }   close the open reports, keep the post (staff; logged)
export const POST = route<{ id: string }>("staff", async ({ req, params, viewer }) => {
  const { reason } = await readJson(req, dismissInput);
  await dismissReports(viewer, params.id, reason);
});
