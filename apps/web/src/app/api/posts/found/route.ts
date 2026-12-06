import { foundPostInput } from "@rokpet/core/posts/post.rules";
import { createFoundPost } from "@rokpet/core/posts/post.service";
import { getLocale } from "next-intl/server";
import { readJson, route } from "@/lib/route";

// POST /api/posts/found -> { id, needsPhone }   (no account needed: a guest gives an email)
export const POST = route("public", async ({ req, viewer }) => {
  const input = await readJson(req, foundPostInput);
  const { id, needsPhone } = await createFoundPost(viewer, input, await getLocale());
  return { id, needsPhone, guest: !viewer };
});
