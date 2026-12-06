"use client";

import { PET_NOW } from "@rokpet/core/posts/post.rules";
import { useTranslations } from "next-intl";
import { ChipGroup } from "@/components/form/ChipGroup";
import { ColourPicker } from "@/components/form/ColourPicker";
import { Field, bigInput } from "@/components/form/Field";
import { Input } from "@/components/ui/input";
import type { Draft } from "@/stores/postDraft";

// Step 2: mostly taps. Lost adds name, breed, a secret mark and an optional reward.
export function StepAbout({ kind, draft, set, errors }: { kind: "lost" | "found"; draft: Draft; set: (p: Partial<Draft>) => void; errors: Record<string, string> }) {
  const t = useTranslations();
  const lost = kind === "lost";

  return (
    <div className="space-y-5 p-4">
      {/* NAME AND BREED */}
      {lost && (
        <div className="grid grid-cols-2 gap-3">
          <Field id="name" label={t("form.name")} error={errors.name}>
            <Input id="name" value={draft.name} maxLength={40} onChange={(e) => set({ name: e.target.value })} className={bigInput} />
          </Field>
          <Field id="breed" label={t("form.breed")} error={errors.breed}>
            <Input id="breed" value={draft.breed} maxLength={60} onChange={(e) => set({ breed: e.target.value })} className={bigInput} />
          </Field>
        </div>
      )}

      {/* TYPE AND SEX */}
      <div>
        <ChipGroup label={t("form.type")} value={draft.petType} onChange={(petType) => set({ petType })} options={[{ value: "dog", label: t("pet.dog") }, { value: "cat", label: t("pet.cat") }]} />
        {errors.petType && <p className="mt-1 text-sm text-destructive" role="alert">{errors.petType}</p>}
      </div>
      <ChipGroup
        label={t("form.sex")}
        value={draft.sex}
        onChange={(sex) => set({ sex })}
        options={[{ value: "male", label: t("pet.male") }, { value: "female", label: t("pet.female") }, { value: "unknown", label: t("pet.unknown") }]}
      />

      {/* COLLAR (found) */}
      {!lost && (
        <ChipGroup
          label={t("form.collar")}
          value={draft.hasCollar === null ? "unknown" : draft.hasCollar ? "yes" : "no"}
          onChange={(v) => set({ hasCollar: v === "unknown" ? null : v === "yes" })}
          options={[{ value: "yes", label: t("common.done") === "Done" ? "Yes" : "បាទ/ចាស" }, { value: "no", label: t("pet.noCollar") }, { value: "unknown", label: t("pet.unknown") }]}
        />
      )}

      {/* COLOUR */}
      <ColourPicker label={t("form.colour")} value={draft.colours} onChange={(colours) => set({ colours })} />

      {/* MARKS */}
      <Field id="marks" label={t("form.marks")} error={errors.publicMarks}>
        <Input id="marks" value={draft.publicMarks} maxLength={200} placeholder={t("form.marksHint")} onChange={(e) => set({ publicMarks: e.target.value })} className={bigInput} />
      </Field>

      {/* SECRET MARK (lost) */}
      {lost && (
        <Field id="secret" label={t("form.secret")} help={t("form.secretHelp")} error={errors.secretMark}>
          <Input id="secret" value={draft.secretMark} maxLength={200} placeholder={t("form.secretHint")} onChange={(e) => set({ secretMark: e.target.value })} className={`${bigInput} border-primary`} />
        </Field>
      )}

      {/* PET NOW (found) */}
      {!lost && (
        <ChipGroup label={t("form.petNow")} value={draft.petNow} onChange={(petNow) => set({ petNow })} options={PET_NOW.map((v) => ({ value: v, label: t(`pet.petNow.${v}`) }))} />
      )}

      {/* REWARD (lost, optional, small) */}
      {lost && (
        <Field id="reward" label={`${t("form.reward")} (${t("common.optional")})`} help={t("form.rewardHelp")} error={errors.rewardUsd}>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
            <Input id="reward" inputMode="numeric" value={draft.rewardUsd} onChange={(e) => set({ rewardUsd: e.target.value.replace(/\D/g, "").slice(0, 5) })} className={`${bigInput} pl-7`} />
          </div>
        </Field>
      )}
    </div>
  );
}
