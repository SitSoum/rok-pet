import type { PostDetail } from "@rokpet/core/posts/post.view";
import { CircleCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { TopBar } from "@/components/layout/TopBar";

export async function DoneHeader({ post }: { post: PostDetail }) {
  const t = await getTranslations("form");
  return (
    <>
      <TopBar title={post.kind === "lost" ? t("liveTitle") : t("thanksTitle")} backHref="/" />
      <section className="flex items-start gap-3 bg-card px-4 py-4">
        <CircleCheck className="mt-0.5 size-8 shrink-0 fill-found text-white" />
        <div>
          <p className="font-semibold">{post.kind === "lost" ? t("liveTitle") : t("thanksTitle")}</p>
          <p className="text-sm text-muted-foreground">{t("matchesSoon")}</p>
        </div>
      </section>
    </>
  );
}
