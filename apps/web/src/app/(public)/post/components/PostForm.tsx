"use client";

import { foundPostInput, lostPostInput } from "@rokpet/core/posts/post.rules";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { BottomBar } from "@/components/feedback/BottomBar";
import { StepProgress } from "@/components/form/StepProgress";
import { Button } from "@/components/ui/button";
import { ApiError, api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { useErrorText } from "@/lib/errorText";
import { useHydrated } from "@/lib/useHydrated";
import { usePostDraft, type Draft } from "@/stores/postDraft";
import { FormTopBar } from "./FormTopBar";
import { StepAbout } from "./StepAbout";
import { StepCheck } from "./StepCheck";
import { StepPhotos } from "./StepPhotos";
import { StepWhere } from "./StepWhere";

// =========================
// POST FORM
// =========================
// Three short steps and a check screen, the same for lost and found (deck pages 4 and 5).
// The draft lives in localStorage, so sign-in and the phone check lose nothing.
export function PostForm({ kind }: { kind: "lost" | "found" }) {
  const t = useTranslations();
  const router = useRouter();
  const errorText = useErrorText();
  const hydrated = useHydrated();
  const draft = usePostDraft((s) => s.drafts[kind]);
  const update = usePostDraft((s) => s.update);
  const reset = usePostDraft((s) => s.reset);
  const { data: session } = authClient.useSession();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);

  const set = (patch: Partial<Draft>) => update(kind, patch);
  const signedIn = !!session;
  const phoneVerified = !!session?.user.phoneNumberVerified;

  // =========================
  // BUILD AND CHECK
  // =========================
  const payload = () => ({
    petType: draft.petType ?? undefined,
    sex: draft.sex,
    colours: draft.colours,
    hasCollar: draft.hasCollar,
    publicMarks: draft.publicMarks,
    lat: draft.place.point?.lat ?? 0,
    lng: draft.place.point?.lng ?? 0,
    placeText: draft.place.placeText,
    landmarkId: draft.place.landmarkId,
    fromGpsCollar: draft.place.fromGpsCollar,
    seenAt: draft.seenAt,
    photoKeys: draft.photos.map((p) => p.key),
    ...(kind === "lost"
      ? { name: draft.name, breed: draft.breed, secretMark: draft.secretMark, rewardUsd: draft.rewardUsd ? Number(draft.rewardUsd) : null }
      : { petNow: draft.petNow, guestEmail: signedIn ? undefined : draft.guestEmail || undefined }),
  });

  // Which fields belong to which step, so "Next" only checks its own step
  const stepFields: Record<1 | 2 | 3, string[]> = {
    1: ["photoKeys"],
    2: ["petType", "sex", "colours", "publicMarks", "name", "breed", "secretMark", "rewardUsd", "petNow"],
    3: ["lat", "placeText", "seenAt", "guestEmail"],
  };

  const check = (upTo: 1 | 2 | 3): boolean => {
    const schema = kind === "lost" ? lostPostInput : foundPostInput;
    const result = schema.safeParse(payload());
    const found: Record<string, string> = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = String(issue.path[0] ?? "");
        const step = (Object.entries(stepFields).find(([, fields]) => fields.includes(field))?.[0] ?? "3") as "1" | "2" | "3";
        if (Number(step) <= upTo && !found[field]) found[field] = errorText(field === "lat" && !draft.place.point ? "place_required" : issue.message.startsWith("Invalid") || issue.message.includes("expected") ? requiredCode(field) : issue.message);
      }
    }
    if (kind === "found" && !signedIn && upTo >= 3 && !draft.guestEmail) found.guestEmail = errorText("email_required");
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  // =========================
  // NAVIGATE
  // =========================
  const next = () => {
    if (draft.step < 4 && check(draft.step as 1 | 2 | 3)) {
      set({ step: (draft.step + 1) as Draft["step"] });
      window.scrollTo({ top: 0 });
    }
  };
  const back = () => (draft.step === 1 ? router.push("/post") : set({ step: (draft.step - 1) as Draft["step"] }));

  // =========================
  // SEND
  // =========================
  const send = async () => {
    if (!check(3)) return;
    const here = `/post/${kind}`;
    if (kind === "lost" && !signedIn) return router.push(`/sign-in?next=${encodeURIComponent(here)}`);
    if (kind === "lost" && !phoneVerified) return router.push(`/me/phone?next=${encodeURIComponent(here)}`);

    setSending(true);
    try {
      const res = await api<{ id: string; needsPhone?: boolean; guest?: boolean }>(`/api/posts/${kind}`, { method: "POST", json: payload() });
      reset(kind);
      const qs = res.guest ? "?guest=1" : res.needsPhone ? "?finish=1" : "";
      router.push(`/posts/${res.id}/done${qs}`);
    } catch (err) {
      if (err instanceof ApiError && err.code === "phone_required") return router.push(`/me/phone?next=${encodeURIComponent(here)}`);
      if (err instanceof ApiError && err.code === "sign_in_required") return router.push(`/sign-in?next=${encodeURIComponent(here)}`);
      if (err instanceof ApiError && err.code === "invalid") setErrors(Object.fromEntries(Object.entries(err.fields).map(([k, v]) => [k, errorText(v)])));
      toast.error(errorText(err));
      setSending(false);
    }
  };

  if (!hydrated) return null;
  const title = kind === "lost" ? t("form.lostTitle") : t("form.foundTitle");
  const stepTitle = { 1: t("form.stepPhotos"), 2: kind === "lost" ? t("form.stepAbout") : t("form.stepAboutFound"), 3: t("form.stepWhere") } as const;

  return (
    <>
      {/* HEADER */}
      <FormTopBar title={draft.step === 4 ? (kind === "lost" ? t("form.checkPostTitle") : t("form.checkReportTitle")) : title} onBack={back} />
      {draft.step < 4 && <StepProgress step={draft.step as 1 | 2 | 3} title={stepTitle[draft.step as 1 | 2 | 3]} />}

      {/* STEP */}
      {draft.step === 1 && <StepPhotos kind={kind} draft={draft} set={set} error={errors.photoKeys} />}
      {draft.step === 2 && <StepAbout kind={kind} draft={draft} set={set} errors={errors} />}
      {draft.step === 3 && <StepWhere kind={kind} draft={draft} set={set} errors={errors} signedIn={signedIn} />}
      {draft.step === 4 && <StepCheck kind={kind} draft={draft} signedIn={signedIn} phoneVerified={phoneVerified} />}

      {/* ACTIONS */}
      <BottomBar>
        {draft.step < 4 ? (
          <Button size="cta" onClick={next}>
            {draft.step === 3 ? (kind === "lost" ? t("form.checkPost") : t("form.checkReport")) : t("common.next")}
          </Button>
        ) : (
          <Button size="cta" onClick={send} disabled={sending}>
            {sending ? t("common.loading") : kind === "lost" ? t("form.post") : t("form.sendReport")}
          </Button>
        )}
        {draft.step === 1 && (draft.photos.length > 0 || draft.petType) && (
          <button type="button" onClick={() => reset(kind)} className="mx-auto block min-h-11 text-sm text-muted-foreground">
            {t("form.startOver")}
          </button>
        )}
      </BottomBar>
    </>
  );
}

// zod's own "Invalid input" messages become the field's "required" text
function requiredCode(field: string): string {
  return { petType: "invalid", photoKeys: "photo_required", placeText: "place_required", secretMark: "secret_required", guestEmail: "email_required" }[field] ?? "invalid";
}
