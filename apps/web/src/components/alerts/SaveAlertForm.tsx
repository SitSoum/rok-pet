"use client";

import type { SavedFilters } from "@rokpet/core/alerts/savedSearch.rules";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Field, bigInput } from "@/components/form/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useErrorText } from "@/lib/errorText";

type Fingerprint = { vector: number[]; model: string };

// =========================
// SAVE ALERT FORM
// =========================
// "Email me new matches". Signed-in people save with their account email;
// visitors type one. A photo search saves the photo's fingerprint, never the photo.
export function SaveAlertForm({ filters, fingerprint, signedIn }: { filters: SavedFilters; fingerprint?: Fingerprint; signedIn: boolean }) {
  const t = useTranslations("saved");
  const router = useRouter();
  const errorText = useErrorText();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/api/saved-searches", { method: "POST", json: { filters, fingerprint, email: signedIn ? undefined : email } });
      toast.success(t("savedToast"));
      if (signedIn) router.push("/saved");
      else setDone(true);
    } catch (err) {
      toast.error(errorText(err));
      setBusy(false);
    }
  };

  if (done) return <p className="text-sm font-medium text-found">{t("savedToast")}</p>;

  return (
    <form onSubmit={save} className="space-y-3">
      {!signedIn && (
        <Field id="alert-email" label={t("emailLabel")}>
          <Input id="alert-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={bigInput} />
        </Field>
      )}
      <Button type="submit" size="cta" disabled={busy || (!signedIn && !email)}>
        {t("save")}
      </Button>
      <p className="text-xs text-muted-foreground">{t("stopNote")}</p>
    </form>
  );
}
