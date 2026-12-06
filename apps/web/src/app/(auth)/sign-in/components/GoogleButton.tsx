"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function GoogleButton({ backTo }: { backTo: string }) {
  const t = useTranslations("auth");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  // =========================
  // SIGN IN
  // =========================
  const signIn = async () => {
    setBusy(true);
    setFailed(false);
    // the form draft is in localStorage, so leaving for Google loses nothing
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: backTo });
    if (error) {
      setFailed(true);
      setBusy(false);
    }
  };

  // =========================
  // UI
  // =========================
  return (
    <section className="mt-6">
      {/* ERROR */}
      {failed && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-destructive">{t("failed")}</p>}

      {/* BUTTON */}
      <Button type="button" size="cta" variant="outline" onClick={signIn} disabled={busy} className="border-input">
        <svg viewBox="0 0 24 24" aria-hidden className="size-5">
          <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
          <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
          <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z" />
          <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9z" />
        </svg>
        {busy ? t("opening") : t("google")}
      </Button>

      {/* PRIVACY */}
      <p className="mt-2 text-center text-xs text-muted-foreground">{t("privacy")}</p>
    </section>
  );
}
