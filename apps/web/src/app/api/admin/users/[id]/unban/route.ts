import { unbanInput } from "@rokpet/core/admin/admin.rules";
import { unbanUser } from "@rokpet/core/admin/admin.service";
import { readJson, route } from "@/lib/route";

// POST /api/admin/users/:id/unban { reason }   (admins only; logged)
export const POST = route<{ id: string }>("staff", async ({ req, params, viewer }) => {
  const { reason } = await readJson(req, unbanInput);
  await unbanUser(viewer, params.id, reason);
});
