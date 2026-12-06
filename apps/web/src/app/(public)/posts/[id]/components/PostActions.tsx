"use client";

import type { PostDetail } from "@rokpet/core/posts/post.view";
import { Flag, Printer, ShareNetwork } from "@phosphor-icons/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { alertSuccess } from "@/lib/alert";
import { BottomBar } from "@/components/feedback/BottomBar";
import { SafetyNote } from "@/components/feedback/Note";
import { Button } from "@/components/ui/button";
import { ReportSheet } from "./ReportSheet";

// =========================
// POST ACTIONS
// =========================
// Share and poster for everyone. The main button depends on who is looking:
// the owner manages the post; others say "I found this pet" or "Is this my pet?".
export function PostActions({ post, signedIn }: { post: PostDetail; signedIn: boolean }) {
  const t = useTranslations();
  const [reportOpen, setReportOpen] = useState(false);
  const open = post.status === "live" || post.status === "matched";

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: t("postPage.shareText"), url }).catch(() => undefined);
    } else {
      await navigator.clipboard.writeText(url);
      alertSuccess(t("postPage.linkCopied"));
    }
  };

  return (
    <>
      {/* SMALL ACTIONS */}
      <section className="mt-2 grid grid-cols-3 bg-card text-sm">
        <button type="button" onClick={share} className="flex min-h-14 flex-col items-center justify-center gap-1">
          <ShareNetwork className="size-5" />
          {t("postPage.share")}
        </button>
        <Link href={`/posts/${post.id}/poster`} className="flex min-h-14 flex-col items-center justify-center gap-1">
          <Printer className="size-5" />
          {t("postPage.poster")}
        </Link>
        {!post.isOwner && (
          <button type="button" onClick={() => setReportOpen(true)} className="flex min-h-14 flex-col items-center justify-center gap-1 text-muted-foreground">
            <Flag className="size-5" />
            {t("postPage.report")}
          </button>
        )}
      </section>

      {/* SAFETY */}
      <SafetyNote className="px-4 py-3" />

      {/* MAIN ACTION */}
      {open && (
        <BottomBar>
          {post.isOwner ? (
            <Button asChild size="cta" variant="brandOutline">
              <Link href="/me/posts">{t("postPage.managePost")}</Link>
            </Button>
          ) : post.kind === "lost" ? (
            <Button asChild size="cta">
              <Link href="/post/found">{t("postPage.foundIt")}</Link>
            </Button>
          ) : (
            <Button asChild size="cta">
              <Link href={signedIn ? `/claims/new?found=${post.id}` : `/sign-in?next=${encodeURIComponent(`/claims/new?found=${post.id}`)}`}>{t("postPage.isThisMine")}</Link>
            </Button>
          )}
        </BottomBar>
      )}

      <ReportSheet postId={post.id} open={reportOpen} onOpenChange={setReportOpen} />
    </>
  );
}
