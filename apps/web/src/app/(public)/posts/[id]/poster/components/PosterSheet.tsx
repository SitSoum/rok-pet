"use client";

import type { PostDetail } from "@rokpet/core/posts/post.view";
import { formatLocal } from "@rokpet/core/shared/time";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { BottomBar } from "@/components/feedback/BottomBar";
import { Chip } from "@/components/form/ChipGroup";
import { PetPhoto } from "@/components/pets/PetPhoto";
import { petTitle } from "@/components/pets/petTitle";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

// =========================
// POSTER SHEET
// =========================
// The poster itself, A4 or A5. "Save as PDF" opens the browser's print dialog
// (Save as PDF on phones and laptops); print CSS hides everything but the poster.
export function PosterSheet({ post, qrSvg, phone }: { post: PostDetail; qrSvg: string; phone: string | null }) {
  const t = useTranslations();
  const [size, setSize] = useState<"A4" | "A5">("A4");
  const [withPhone, setWithPhone] = useState(false);
  const heading = t(`poster.${post.kind}${post.petType === "dog" ? "Dog" : "Cat"}` as "poster.lostDog");

  return (
    <>
      {/* PAGE SIZE FOR PRINT */}
      <style>{`@page { size: ${size}; margin: 12mm; }`}</style>

      {/* POSTER */}
      <article className="mx-4 mt-4 overflow-hidden rounded-lg border-2 border-foreground/10 bg-white text-center print:m-0 print:rounded-none print:border-0">
        <h1 className={cn("py-3 text-3xl font-extrabold tracking-wide text-white print:text-5xl", post.kind === "lost" ? "bg-lost" : "bg-found")}>{heading}</h1>
        <div className="space-y-2 p-4">
          <PetPhoto src={post.photos[0] ?? null} alt={heading} petType={post.petType} className="mx-auto aspect-[4/3] max-h-[45vh] w-full rounded print:max-h-none" />
          <p className="text-2xl font-bold">{post.name ?? petTitle(post, t as never)}</p>
          {post.name && <p className="text-sm text-muted-foreground print:text-base">{petTitle({ ...post, name: null }, t as never)}</p>}
          <p className="text-sm print:text-base">
            {post.placeText}, {formatLocal(new Date(post.seenAt))}
          </p>
          {post.publicMarks && <p className="text-sm print:text-base">{post.publicMarks}</p>}
          {post.rewardUsd && <p className="text-sm text-secondary-foreground print:text-base">{t("pet.reward", { amount: post.rewardUsd })}</p>}
          {withPhone && phone && <p className="text-2xl font-bold">{phone}</p>}

          {/* QR */}
          <div className="mx-auto flex max-w-80 items-center gap-3 pt-2 text-left">
            <div className="size-24 shrink-0 print:size-32" dangerouslySetInnerHTML={{ __html: qrSvg }} />
            <p className="text-sm font-medium print:text-base">{t("poster.scan")}</p>
          </div>
        </div>
      </article>

      {/* OPTIONS */}
      <section className="space-y-4 px-4 py-4 print:hidden">
        <div className="flex items-center gap-2">
          <span className="text-sm">{t("poster.size")}</span>
          {(["A4", "A5"] as const).map((s) => (
            <Chip key={s} pressed={size === s} onClick={() => setSize(s)}>
              {s}
            </Chip>
          ))}
        </div>
        {phone && (
          <label className="flex min-h-11 items-center justify-between gap-3">
            <span>
              <span className="block text-sm font-medium">{t("poster.addPhone")}</span>
              <span className="block text-xs text-muted-foreground">{t("poster.addPhoneHelp")}</span>
            </span>
            <Switch checked={withPhone} onCheckedChange={setWithPhone} />
          </label>
        )}
      </section>

      <BottomBar className="print:hidden">
        <Button size="cta" onClick={() => window.print()}>
          {t("poster.download")}
        </Button>
      </BottomBar>
    </>
  );
}
