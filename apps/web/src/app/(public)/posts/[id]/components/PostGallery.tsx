"use client";

import type { PostDetail } from "@rokpet/core/posts/post.view";
import { CaretLeft } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { KindBadge } from "@/components/pets/Badges";
import { PetPhoto } from "@/components/pets/PetPhoto";
import { petTitle } from "@/components/pets/petTitle";

// Swipe through up to 3 photos; "1/3" in the corner
export function PostGallery({ post }: { post: PostDetail }) {
  const t = useTranslations();
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const title = petTitle(post, t as never);
  const photos = post.photos.length ? post.photos : [null];

  return (
    <section className="relative">
      {/* PHOTOS */}
      <div
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {photos.map((src, i) => (
          <PetPhoto key={src ?? i} src={src} alt={`${title} ${i + 1}`} petType={post.petType} className="w-full shrink-0 snap-center" />
        ))}
      </div>

      {/* BACK */}
      <button
        type="button"
        onClick={() => (history.length > 1 ? router.back() : router.push("/"))}
        aria-label={t("common.back")}
        className="absolute left-3 top-[max(0.75rem,env(safe-area-inset-top))] grid size-11 place-items-center rounded-full bg-black/45 text-white"
      >
        <CaretLeft className="size-6" />
      </button>

      <KindBadge kind={post.kind} className="absolute right-3 top-[max(1.25rem,env(safe-area-inset-top))]" />
      {photos.length > 1 && (
        <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-0.5 text-xs text-white">{t("postPage.photoOf", { n: index + 1, total: photos.length })}</span>
      )}
    </section>
  );
}
