"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function GoogleButton({ backTo }: { backTo: string }) {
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
      {failed && (
        <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          Sign-in didn&apos;t finish. Your form is saved. Please try again.
        </p>
      )}

      {/* BUTTON */}
      <button
        type="button"
        onClick={signIn}
        disabled={busy}
        className="w-full rounded-full border border-neutral-300 bg-white py-3 font-semibold disabled:opacity-60"
      >
        {busy ? "Opening Google..." : "Continue with Google"}
      </button>

      {/* PRIVACY */}
      <p className="mt-2 text-center text-xs text-neutral-600">
        We only see your name and email. We never post for you.
      </p>
    </section>
  );
}
