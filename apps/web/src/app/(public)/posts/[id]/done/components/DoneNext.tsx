import type { PostDetail } from "@rokpet/core/posts/post.view";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { BottomBar } from "@/components/feedback/BottomBar";
import { Note } from "@/components/feedback/Note";
import { Button } from "@/components/ui/button";

// What to do now: finish the phone check (found), see look-alikes, print a poster
export async function DoneNext({ post, guest, needsPhone }: { post: PostDetail; guest: boolean; needsPhone: boolean }) {
  const t = await getTranslations("form");

  return (
    <>
      <section className="space-y-3 p-4">
        {guest && <Note>{t("guestEmailHelp")}</Note>}
        {needsPhone && <Note>{t("finishNote")}</Note>}
      </section>

      <BottomBar>
        {needsPhone ? (
          <Button asChild size="cta">
            <Link href={`/me/phone?next=${encodeURIComponent(`/posts/${post.id}`)}`}>{t("finishNow")}</Link>
          </Button>
        ) : (
          <Button asChild size="cta">
            <Link href={post.kind === "lost" ? "/alerts" : "/search?kind=lost"}>{post.kind === "lost" ? t("lookCloser") : t("seeNearby")}</Link>
          </Button>
        )}
        <Button asChild size="cta" variant="brandOutline">
          <Link href={`/posts/${post.id}/poster`}>{t("printPoster")}</Link>
        </Button>
        <p className="text-center text-xs text-muted-foreground">{t("spamNote")}</p>
      </BottomBar>
    </>
  );
}
