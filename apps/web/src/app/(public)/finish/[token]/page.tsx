// (public)/finish/[token]/page.tsx
import { claimGuestReport } from "@rokpet/core/posts/post.service";
import { AppError } from "@rokpet/core/shared/errors";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BottomBar } from "@/components/feedback/BottomBar";
import { StateScreen } from "@/components/feedback/StateScreen";
import { MobilePage } from "@/components/layout/MobilePage";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { getViewer } from "@/lib/viewer";

// The email link for a guest finder (FR-7): sign in, the report becomes theirs, then the phone check
export default async function FinishPage({ params }: PageProps<"/finish/[token]">) {
  const { token } = await params;
  const t = await getTranslations();
  const viewer = await getViewer();

  // =========================
  // NOT SIGNED IN
  // =========================
  if (!viewer) {
    return (
      <MobilePage>
        <TopBar title={t("finish.title")} backHref="/" />
        <StateScreen tone="waiting" title={t("finish.title")} text={t("finish.text")} />
        <BottomBar>
          <Button asChild size="cta">
            <Link href={`/sign-in?next=${encodeURIComponent(`/finish/${token}`)}`}>{t("finish.button")}</Link>
          </Button>
        </BottomBar>
      </MobilePage>
    );
  }

  // =========================
  // SIGNED IN: TAKE THE REPORT
  // =========================
  let postId: string;
  try {
    postId = await claimGuestReport(viewer, token);
  } catch (err) {
    if (!(err instanceof AppError)) throw err;
    return (
      <MobilePage>
        <TopBar title={t("finish.title")} backHref="/" />
        <StateScreen tone="late" title={t("finish.title")} text={t("errors.finish_link_used")} />
        <BottomBar>
          <Button asChild size="cta">
            <Link href="/me/posts">{t("me.myPosts")}</Link>
          </Button>
        </BottomBar>
      </MobilePage>
    );
  }
  redirect(viewer.phoneVerified ? `/posts/${postId}` : `/me/phone?next=${encodeURIComponent(`/posts/${postId}`)}`);
}
