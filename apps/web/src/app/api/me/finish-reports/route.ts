import { finishMyReports } from "@rokpet/core/posts/post.service";
import { route } from "@/lib/route";

// POST /api/me/finish-reports   (right after the phone check: unchecked found reports become checked)
export const POST = route("user", async ({ viewer }) => {
  await finishMyReports(viewer!);
});
