import { lostPostInput } from "@rokpet/core/posts/post.rules";
import { createLostPost } from "@rokpet/core/posts/post.service";
import { readJson, route } from "@/lib/route";

// POST /api/posts/lost -> { id }   (signed in and phone checked)
export const POST = route("user", async ({ req, viewer }) => {
  const input = await readJson(req, lostPostInput);
  return { id: await createLostPost(viewer!, input) };
});
