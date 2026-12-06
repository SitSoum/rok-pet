"use client";

import { foundPostInput, lostPostInput } from "@rokpet/core/posts/post.rules";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { SpinnerGap } from "@phosphor-icons/react";
import { useState } from "react";
import { alertError } from "@/lib/alert";
import { BottomBar } from "@/components/feedback/BottomBar";
import { Bone } from "@/components/feedback/Skeletons";
import { StepProgress } from "@/components/form/StepProgress";
import { Button } from "@/components/ui/button";
import { ApiError, api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { useErrorText } from "@/lib/errorText";
import { showProblems } from "@/lib/motion";
import { useHydrated } from "@/lib/useHydrated";
import { cn } from "@/lib/utils";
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
  // which way the last step change went, so the new step slides in from that side
  const [direction, setDirection] = useState<"next" | "back">("next");

  // A change clears that field's error straight away, so the red goes as soon as it is fixed
  const set = (patch: Partial<Draft>) => {
    const touched = Object.keys(patch).flatMap((key) => {
      if (key === "photos") return ["photoKeys"];
      if (key !== "place" || !patch.place) return [key];
      return [patch.place.point !== draft.place.point && "lat", patch.place.placeText !== draft.place.placeText && "placeText"].filter((k): k is string => !!k);
    });
    update(kind, patch);
    setErrors((prev) => (touched.some((k) => k in prev) ? Object.fromEntries(Object.entries(prev).filter(([k]) => !touched.includes(k))) : prev));
  };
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

  // The problems up to a step, without showing them
  const problems = (upTo: 1 | 2 | 3): Record<string, string> => {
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
    return found;
  };

  // Show the problems: the red text, then a scroll to the first one and a small shake
  const check = (upTo: 1 | 2 | 3): boolean => {
    const found = problems(upTo);
    setErrors(found);
    const ok = Object.keys(found).length === 0;
    if (!ok) showProblems();
    return ok;
  };

  // =========================
  // NAVIGATE
  // =========================
  const next = () => {
    if (draft.step < 4 && check(draft.step as 1 | 2 | 3)) {
      setDirection("next");
      set({ step: (draft.step + 1) as Draft["step"] });
      window.scrollTo({ top: 0 });
    }
  };
  const back = () => {
    if (draft.step === 1) return router.push("/post");
    setDirection("back");
    setErrors({});
    set({ step: (draft.step - 1) as Draft["step"] });
  };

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
      if (err instanceof ApiError && err.code === "invalid") {
        setErrors(Object.fromEntries(Object.entries(err.fields).map(([k, v]) => [k, errorText(v)])));
        showProblems();
      }
      alertError(errorText(err));
      setSending(false);
    }
  };

  // the draft is read from this device first: grey shapes until then
  if (!hydrated) return <FormSkeleton />;
  const title = kind === "lost" ? t("form.lostTitle") : t("form.foundTitle");
  const stepTitle = { 1: t("form.stepPhotos"), 2: kind === "lost" ? t("form.stepAbout") : t("form.stepAboutFound"), 3: t("form.stepWhere") } as const;
  // "Next" stays pale until this step is complete, then turns orange (it still works when pale,
  // and shows what is missing)
  const ready = draft.step === 4 || Object.keys(problems(draft.step as 1 | 2 | 3)).every((field) => !stepFields[draft.step as 1 | 2 | 3].includes(field));

  return (
    <>
      {/* HEADER */}
      <FormTopBar title={draft.step === 4 ? (kind === "lost" ? t("form.checkPostTitle") : t("form.checkReportTitle")) : title} onBack={back} />
      {draft.step < 4 && <StepProgress step={draft.step as 1 | 2 | 3} title={stepTitle[draft.step as 1 | 2 | 3]} />}

      {/* STEP */}
      {/* slides in from the right going forward, from the left going back */}
      <div key={draft.step} className={direction === "next" ? "motion-safe:animate-step-next" : "motion-safe:animate-step-back"}>
        {draft.step === 1 && <StepPhotos kind={kind} draft={draft} set={set} error={errors.photoKeys} />}
        {draft.step === 2 && <StepAbout kind={kind} draft={draft} set={set} errors={errors} />}
        {draft.step === 3 && <StepWhere kind={kind} draft={draft} set={set} errors={errors} signedIn={signedIn} />}
        {draft.step === 4 && <StepCheck kind={kind} draft={draft} signedIn={signedIn} phoneVerified={phoneVerified} />}
      </div>

      {/* ACTIONS */}
      <BottomBar>
        {draft.step < 4 ? (
          <Button
            size="cta"
            onClick={next}
            className={cn("transition-[background-color,color,scale] duration-300 active:scale-[0.98] motion-reduce:transition-none", !ready && "bg-secondary text-secondary-foreground hover:bg-secondary")}
          >
            {draft.step === 3 ? (kind === "lost" ? t("form.checkPost") : t("form.checkReport")) : t("common.next")}
          </Button>
        ) : (
          <Button size="cta" onClick={send} disabled={sending} aria-busy={sending || undefined} className="active:scale-[0.98]">
            {sending && <SpinnerGap className="size-5 animate-spin motion-reduce:animate-none" />}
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
  return { petType: "type_required", photoKeys: "photo_required", placeText: "place_required", secretMark: "secret_required", guestEmail: "email_required" }[field] ?? "invalid";
}

function FormSkeleton() {
  return (
    <div aria-hidden>
      <div className="flex h-14 items-center gap-3 bg-primary px-3">
        <Bone className="size-6 rounded-full bg-white/30" />
        <Bone className="h-5 w-40 bg-white/30" />
      </div>
      <div className="space-y-2 bg-card px-4 py-3">
        <Bone className="h-1.5 w-full rounded-full" />
        <Bone className="h-4 w-32" />
      </div>
      <div className="space-y-4 p-4">
        <Bone className="size-28 rounded-xl" />
        <Bone className="h-14 w-full rounded-lg" />
        <Bone className="h-14 w-full rounded-lg" />
      </div>
    </div>
  );
}
