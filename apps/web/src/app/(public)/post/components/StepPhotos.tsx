"use client";

import { CheckCircle } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { Note } from "@/components/feedback/Note";
import { PhotoPicker } from "@/components/form/PhotoPicker";
import type { Draft } from "@/stores/postDraft";

// Step 1: up to 3 photos, with tips (lost) or safety tips (found)
export function StepPhotos({ kind, draft, set, error }: { kind: "lost" | "found"; draft: Draft; set: (p: Partial<Draft>) => void; error?: string }) {
  const t = useTranslations("form");
  const tips = kind === "lost" ? [t("tipFace"), t("tipOnePet"), t("tipRecent")] : [t("tipWhereYouAre"), t("tipNoChase"), t("tipAngles")];

  return (
    <div className="space-y-5 p-4">
      {/* PHOTOS */}
      <PhotoPicker photos={draft.photos} onChange={(photos) => set({ photos })} camera={kind === "found"} />
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}

      {/* TIPS */}
      <section>
        <h2 className="mb-2 text-sm font-semibold">{kind === "lost" ? t("goodPhotos") : t("stayCalm")}</h2>
        <ul className="space-y-2">
          {tips.map((tip) => (
            <li key={tip} className="flex items-center gap-2 text-sm">
              <CheckCircle className="size-4 text-found" />
              {tip}
            </li>
          ))}
        </ul>
      </section>

      {draft.photos.length > 1 && <Note>{t("mainTip")}</Note>}
    </div>
  );
}
