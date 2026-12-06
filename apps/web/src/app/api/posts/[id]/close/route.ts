import { closePost } from "@rokpet/core/posts/post.service";
import { z } from "zod";
import { readJson, route } from "@/lib/route";

// POST /api/posts/:id/close { outcome: "home" | "closed" }
const body = z.object({ outcome: z.enum(["home", "closed"]) });

export const POST = route<{ id: string }>("user", async ({ req, params, viewer }) => {
  const { outcome } = await readJson(req, body);
  await closePost(viewer!, params.id, outcome);
});
