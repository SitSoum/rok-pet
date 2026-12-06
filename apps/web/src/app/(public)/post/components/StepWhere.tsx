"use client";

import { useTranslations } from "next-intl";
import { TextField } from "@/components/form/TextField";
import { TimeField } from "@/components/form/TimeField";
import { PlacePicker } from "@/components/map/PlacePicker";
import { Note } from "@/components/feedback/Note";
import type { Draft } from "@/stores/postDraft";

// Step 3: where and when. A found report also asks a guest for an email.
export function StepWhere({ kind, draft, set, errors, signedIn }: { kind: "lost" | "found"; draft: Draft; set: (p: Partial<Draft>) => void; errors: Record<string, string>; signedIn: boolean }) {
  const t = useTranslations("form");

  return (
    <div className="space-y-5 p-4">
      {/* PLACE */}
      <PlacePicker
        kind={kind}
        question={kind === "lost" ? t("whereLost") : t("whereFound")}
        value={draft.place}
        onChange={(place) => set({ place })}
        errors={{ place: errors.lat, placeText: errors.placeText }}
      />

      {/* WHEN */}
      <TimeField id="seenAt" label={t("when")} error={errors.seenAt} value={new Date(draft.seenAt)} onChange={(d) => set({ seenAt: d.toISOString() })} />

      {/* GUEST EMAIL (found, not signed in) */}
      {kind === "found" && !signedIn && (
        <>
          <TextField id="guestEmail" label={t("guestEmail")} error={errors.guestEmail} type="email" autoComplete="email" inputMode="email" value={draft.guestEmail} onChange={(e) => set({ guestEmail: e.target.value.trim() })} />
          <Note>{t("guestEmailHelp")}</Note>
        </>
      )}
    </div>
  );
}
