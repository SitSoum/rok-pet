"use client";

import type { PostCard } from "@rokpet/core/posts/post.view";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { BottomBar } from "@/components/feedback/BottomBar";
import { SafetyNote } from "@/components/feedback/Note";
import { Chip } from "@/components/form/ChipGroup";
import { Field } from "@/components/form/Field";
import { PhotoPicker, type PickedPhoto } from "@/components/form/PhotoPicker";
import { PetPhoto } from "@/components/pets/PetPhoto";
import { petTitle } from "@/components/pets/petTitle";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, api } from "@/lib/api";
import { useErrorText } from "@/lib/errorText";

// =========================
// CLAIM FORM
// =========================
// Their found report beside my post, my answer (the secret mark helps), an optional old photo.
// The finder sees this, never my number, until they say yes.
export function ClaimForm({ found, lostOptions, lostId: firstLostId }: { found: PostCard; lostOptions: PostCard[]; lostId: string | null }) {
  const t = useTranslations("claim");
  const tAll = useTranslations();
  const router = useRouter();
  const errorText = useErrorText();
  const [lostId, setLostId] = useState(firstLostId);
  const [answer, setAnswer] = useState("");
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);
  const lost = lostOptions.find((p) => p.id === lostId) ?? null;

  const send = async () => {
    if (!lostId) return;
    setSending(true);
    setError(undefined);
    try {
      const { id } = await api<{ id: string }>("/api/claims", {
        method: "POST",
        json: { lostPostId: lostId, foundPostId: found.id, answerText: answer, answerPhotoKey: photos[0]?.key ?? null },
      });
      router.replace(`/claims/${id}`);
    } catch (err) {
      setSending(false);
      if (err instanceof ApiError && err.fields?.answerText) setError(errorText(err.fields.answerText));
      else toast.error(errorText(err));
    }
  };

  return (
    <>
      <div className="space-y-5 p-4">
        {/* THE PAIR */}
        <section className="grid grid-cols-2 gap-2">
          <figure className="space-y-1">
            <PetPhoto src={found.photoUrl} alt={t("foundReport")} petType={found.petType} className="aspect-square rounded-lg" />
            <figcaption className="text-xs text-muted-foreground">{t("foundReport")}</figcaption>
          </figure>
          <figure className="space-y-1">
            <PetPhoto src={lost?.photoUrl ?? null} alt={t("yourPost")} petType={found.petType} className="aspect-square rounded-lg" />
            <figcaption className="truncate text-xs text-muted-foreground">{lost ? petTitle(lost, tAll as never) : t("yourPost")}</figcaption>
          </figure>
        </section>

        {/* WHICH POST */}
        {lostOptions.length > 1 && (
          <section className="space-y-2">
            <p className="text-sm font-medium">{t("whichPost")}</p>
            <div className="flex flex-wrap gap-2">
              {lostOptions.map((p) => (
                <Chip key={p.id} pressed={p.id === lostId} onClick={() => setLostId(p.id)}>
                  {petTitle(p, tAll as never)}
                </Chip>
              ))}
            </div>
          </section>
        )}

        {/* ANSWER */}
        <Field id="answer" label={t("answer")} help={t("answerHelp")} error={error}>
          <Textarea
            id="answer"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            maxLength={300}
            rows={3}
            aria-describedby="answer-msg"
            aria-invalid={!!error}
            className="bg-card text-base"
          />
        </Field>

        {/* PHOTO */}
        <section className="space-y-2">
          <p className="text-sm font-medium">
            {t("oldPhoto")} <span className="font-normal text-muted-foreground">({tAll("common.optional")})</span>
          </p>
          <PhotoPicker photos={photos} onChange={setPhotos} max={1} />
        </section>

        <p className="text-xs text-muted-foreground">{t("finderSees")}</p>
        <SafetyNote />
      </div>

      <BottomBar>
        <Button size="cta" disabled={!lostId || answer.trim().length < 3 || sending} onClick={send}>
          {t("send")}
        </Button>
      </BottomBar>
    </>
  );
}
