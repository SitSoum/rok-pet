import type { PostDetail } from "@rokpet/core/posts/post.view";
import { getTranslations } from "next-intl/server";
import { StaticPinMap } from "@/components/map/StaticPinMap";

// The map with a soft circle: where to look
export async function PostPlace({ post }: { post: PostDetail }) {
  const t = await getTranslations("postPage");

  return (
    <section className="mt-2 bg-card px-4 py-4">
      <h2 className="text-sm font-semibold">{t("searchArea")}</h2>
      <p className="mt-0.5 text-sm">{post.placeText}</p>
      <StaticPinMap point={{ lat: post.lat, lng: post.lng }} kind={post.kind} className="mt-3 h-44 rounded-lg" />
      {post.kind === "lost" && <p className="mt-2 text-xs text-muted-foreground">{t("aboutOneKm")}</p>}
    </section>
  );
}
