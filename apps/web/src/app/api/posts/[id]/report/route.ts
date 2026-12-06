import { reportInput, reportPost } from "@rokpet/core/moderation/report.service";
import { readJson, route } from "@/lib/route";

// POST /api/posts/:id/report { reason, details? }   (open to guests; the poster never sees who)
export const POST = route<{ id: string }>("public", async ({ req, params, viewer }) => {
  await reportPost(viewer, params.id, await readJson(req, reportInput));
});
