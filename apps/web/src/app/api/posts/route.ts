import { listFilters } from "@rokpet/core/posts/post.rules";
import { searchPosts } from "@rokpet/core/posts/post.service";
import { route } from "@/lib/route";

// GET /api/posts?kind=&petType=&...&page=  (the "Load more" button)
export const GET = route("public", async ({ req }) => {
  const filters = listFilters.parse(Object.fromEntries(new URL(req.url).searchParams));
  return searchPosts(filters);
});
