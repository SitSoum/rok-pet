import { showPhone } from "@rokpet/core/admin/admin.service";
import { route } from "@/lib/route";

// POST /api/admin/users/:id/phone -> { phone }   the "Show" button; every press is logged
export const POST = route<{ id: string }>("staff", async ({ params, viewer }) => ({ phone: await showPhone(viewer, params.id) }));
