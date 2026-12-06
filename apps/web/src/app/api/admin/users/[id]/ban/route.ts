import { banInput } from "@rokpet/core/admin/admin.rules";
import { banUser } from "@rokpet/core/admin/admin.service";
import { readJson, route } from "@/lib/route";

// POST /api/admin/users/:id/ban { reason }   (admins only; ends their sessions; logged)
export const POST = route<{ id: string }>("staff", async ({ req, params, viewer }) => {
  const { reason } = await readJson(req, banInput);
  await banUser(viewer, params.id, reason);
});
