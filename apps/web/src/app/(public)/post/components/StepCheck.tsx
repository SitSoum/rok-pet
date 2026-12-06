"use client";

import { formatLocalTagged } from "@rokpet/core/shared/time";
import { useTranslations } from "next-intl";
import { Note } from "@/components/feedback/Note";
import { KindBadge } from "@/components/pets/Badges";
import { PetPhoto } from "@/components/pets/PetPhoto";
import { petTitle } from "@/components/pets/petTitle";
import type { Draft } from "@/stores/postDraft";

// Step 4: how the post will look, then Post / Send report
export function StepCheck({ kind, draft, signedIn, phoneVerified }: { kind: "lost" | "found"; draft: Draft; signedIn: boolean; phoneVerified: boolean }) {
  const t = useTranslations();
  const title = petTitle({ name: draft.name || null, petType: draft.petType ?? "dog", colours: draft.colours, breed: draft.breed || null }, t as never);
  const reward = Number(draft.rewardUsd) || 0;

  return (
    <div className="space-y-4 p-4">
      {/* PREVIEW */}
      <article className="overflow-hidden rounded-xl bg-card shadow-xs">
        <PetPhoto src={draft.photos[0]?.url ?? null} alt={title} petType={draft.petType ?? "dog"} className="aspect-[4/3]">
          <KindBadge kind={kind} className="absolute left-3 top-3" />
        </PetPhoto>
        <div className="space-y-1 p-3">
          <p className="font-semibold">{title}</p>
          {kind === "found" && <p className="text-sm text-found">{t(`pet.petNow.${draft.petNow}`)}</p>}
          {kind === "lost" && reward > 0 && <p className="text-sm text-secondary-foreground">{t("pet.reward", { amount: reward })}</p>}
          <p className="text-sm text-muted-foreground">
            {draft.place.placeText}, {formatLocalTagged(new Date(draft.seenAt))}
          </p>
        </div>
      </article>

      {/* WHAT HAPPENS NEXT */}
      {kind === "found" ? (
        <Note>{t("form.goesUpNow")}</Note>
      ) : (
        <>
          {!signedIn && <Note>{t("form.signInToPost")}</Note>}
          {signedIn && !phoneVerified && <Note>{t("form.checkPhoneToPost")}</Note>}
        </>
      )}
    </div>
  );
}
