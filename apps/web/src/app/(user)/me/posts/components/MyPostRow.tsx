"use client";

import type { PostCard } from "@rokpet/core/posts/post.view";
import { DotsThree } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { alertError } from "@/lib/alert";
import { KindBadge, StatusBadge } from "@/components/pets/Badges";
import { PetPhoto } from "@/components/pets/PetPhoto";
import { petTitle } from "@/components/pets/petTitle";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { api } from "@/lib/api";
import { useErrorText } from "@/lib/errorText";

type Row = PostCard & { hidden: boolean; claimsWaiting?: number; waitingClaimId?: string | null; yesClaimId?: string | null };

// =========================
// MY POST ROW
// =========================
// Photo, kind, status and what is waiting. "..." opens: view, poster, home, close.
export function MyPostRow({ post }: { post: Row }) {
  const t = useTranslations();
  const format = useFormatter();
  const router = useRouter();
  const errorText = useErrorText();
  const [open, setOpen] = useState(false);
  const title = petTitle(post, t as never);
  const isOpen = post.status === "live" || post.status === "matched";

  const close = async (outcome: "home" | "closed") => {
    try {
      await api(`/api/posts/${post.id}/close`, { method: "POST", json: { outcome } });
      setOpen(false);
      if (outcome === "home") router.push(`/posts/${post.id}/home`);
      else router.refresh();
    } catch (err) {
      alertError(errorText(err));
    }
  };

  return (
    <article className="flex gap-3 rounded-xl bg-card p-2.5 shadow-xs">
      {/* PHOTO */}
      <Link href={`/posts/${post.id}`} className="shrink-0">
        <PetPhoto src={post.photoUrl} alt={title} petType={post.petType} className="size-24 rounded-lg" />
      </Link>

      {/* DETAILS */}
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap gap-1">
          <KindBadge kind={post.kind} />
          <StatusBadge status={post.hidden ? "hidden" : post.status} />
        </div>
        <p className="truncate text-sm font-semibold">{title}</p>
        {post.unchecked && (
          <Link href={`/me/phone?next=/me/posts`} className="block text-xs font-semibold text-lost">
            {t("myPosts.unfinished")}
          </Link>
        )}
        {!!post.claimsWaiting && post.waitingClaimId && (
          <Link href={`/claims/${post.waitingClaimId}/answer`} className="block text-xs font-semibold text-lost">
            {t("myPosts.claimsWaiting", { count: post.claimsWaiting })}
          </Link>
        )}
        {post.yesClaimId && (
          <Link href={`/claims/${post.yesClaimId}`} className="block text-xs font-semibold text-found">
            {t("myPosts.finderSaidYes")}
          </Link>
        )}
        <p className="text-xs text-muted-foreground">{t("myPosts.posted", { date: format.dateTime(new Date(post.createdAt), { day: "numeric", month: "short" }) })}</p>
      </div>

      {/* MORE */}
      {isOpen && (
        <button type="button" onClick={() => setOpen(true)} aria-label={t("postPage.managePost")} className="grid size-11 shrink-0 place-items-center self-end text-muted-foreground">
          <DotsThree className="size-5" />
        </button>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-2xl">
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
          </SheetHeader>
          <ul className="divide-y px-4 pb-2 text-sm">
            <li>
              <Link href={`/posts/${post.id}`} className="flex min-h-12 items-center">
                {t("myPosts.viewPost")}
              </Link>
            </li>
            <li>
              <Link href={`/posts/${post.id}/poster`} className="flex min-h-12 items-center">
                {t("form.printPoster")}
              </Link>
            </li>
            <li>
              <button type="button" onClick={() => close("home")} className="flex min-h-12 w-full items-center font-semibold text-found">
                {post.kind === "lost" ? (post.name ? t("myPosts.markHome", { name: post.name }) : t("myPosts.petHome")) : t("myPosts.petBack")}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => close("closed")} className="flex min-h-12 w-full items-center text-destructive">
                {t("myPosts.closeNotLooking")}
              </button>
            </li>
          </ul>
          <p className="px-4 pb-6 text-xs text-muted-foreground">{t("myPosts.closeNote")}</p>
        </SheetContent>
      </Sheet>
    </article>
  );
}
