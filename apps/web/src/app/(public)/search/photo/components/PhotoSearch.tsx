"use client";

import type { PhotoSearch as Result } from "@rokpet/core/search/photoSearch.service";
import { Camera, Check, SpinnerGap, UploadSimple } from "@phosphor-icons/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { alertError } from "@/lib/alert";
import { SaveAlertForm } from "@/components/alerts/SaveAlertForm";
import { EmptyState } from "@/components/feedback/EmptyState";
import { PetGrid } from "@/components/pets/PetCard";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useErrorText } from "@/lib/errorText";

// =========================
// PHOTO SEARCH
// =========================
// Pick or take a photo, see the closest-looking public posts. The photo is never kept.
export function PhotoSearch({ signedIn }: { signedIn: boolean }) {
  const t = useTranslations("photoSearch");
  const tSaved = useTranslations("saved");
  const errorText = useErrorText();
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  // =========================
  // SEARCH
  // =========================
  const search = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setBusy(true);
    try {
      const form = new FormData();
      form.append("photo", file);
      setResult(await api<Result>("/api/search/photo", { method: "POST", body: form }));
    } catch (err) {
      alertError(errorText(err));
      setPreview(null);
    } finally {
      setBusy(false);
      if (camera.current) camera.current.value = "";
      if (gallery.current) gallery.current.value = "";
    }
  };

  const again = () => {
    setResult(null);
    setPreview(null);
  };

  return (
    <div className="space-y-4 p-4">
      {/* PICK */}
      {!preview && (
        <>
          <div className="space-y-2.5">
            <Button size="cta" onClick={() => camera.current?.click()}>
              <Camera className="size-5" />
              {t("take")}
            </Button>
            <Button size="cta" variant="brandOutline" onClick={() => gallery.current?.click()}>
              <UploadSimple className="size-5" />
              {t("choose")}
            </Button>
          </div>
          <section className="space-y-2">
            <h2 className="text-sm font-semibold">{t("tipsTitle")}</h2>
            <ul className="space-y-1.5 text-sm">
              {[t("tip1"), t("tip2"), t("tip3")].map((tip) => (
                <li key={tip} className="flex items-center gap-2">
                  <Check className="size-4 text-found" />
                  {tip}
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">{t("formats")}</p>
          </section>
        </>
      )}

      {/* MY PHOTO */}
      {preview && (
        <section className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- a local preview, not a served image */}
          <img src={preview} alt={t("yourPhoto")} className="size-20 rounded-lg object-cover" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{busy ? t("searching") : result && result.results.length > 0 ? t("resultsTitle") : t("yourPhoto")}</p>
            {result && result.results.length > 0 && <p className="text-xs text-muted-foreground">{t("compared")}</p>}
          </div>
          {busy && <SpinnerGap className="size-5 animate-spin text-muted-foreground" />}
        </section>
      )}

      {/* RESULTS */}
      {result && result.results.length > 0 && <PetGrid posts={result.results} />}
      {result && result.results.length === 0 && <EmptyState title={t("noneTitle")} text={t("noneText")} className="py-6" />}

      {/* NEXT */}
      {result && (
        <section className="space-y-3 pt-2">
          <h2 className="font-semibold">{tSaved("emailMe")}</h2>
          <SaveAlertForm filters={{}} fingerprint={result.fingerprint} signedIn={signedIn} />
          <div className="flex justify-between gap-3 pt-2 text-sm font-semibold">
            <button type="button" onClick={again} className="text-primary">
              {t("again")}
            </button>
            <Link href="/post/found" className="text-primary">
              {t("notHere")}
            </Link>
          </div>
        </section>
      )}

      <input ref={camera} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" capture="environment" hidden onChange={(e) => search(e.target.files)} />
      <input ref={gallery} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hidden onChange={(e) => search(e.target.files)} />
    </div>
  );
}
