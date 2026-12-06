import { claimGuestReport } from "@rokpet/core/posts/post.service";
import { route } from "@/lib/route";

// POST /api/finish/:token -> { id, needsPhone }   (the email link: the report becomes this person's)
export const POST = route<{ token: string }>("user", async ({ params, viewer }) => {
  const id = await claimGuestReport(viewer!, params.token);
  return { id, needsPhone: !viewer!.phoneVerified };
});
