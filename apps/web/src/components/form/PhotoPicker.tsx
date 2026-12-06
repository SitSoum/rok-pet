"use client";

import { MAX_PHOTOS } from "@rokpet/core/shared/rules";
import { Camera, Plus, SpinnerGap, X } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { alertError } from "@/lib/alert";
import { api } from "@/lib/api";
import { useErrorText } from "@/lib/errorText";
import { cn } from "@/lib/utils";

export type PickedPhoto = { key: string; url: string };

// =========================
// PHOTO PICKER
// =========================
// Up to 3 photos. Each one uploads at once (the server shrinks it and drops GPS data).
// The first is the main photo; tap another to make it the main one.
export function PhotoPicker({
  photos,
  onChange,
  camera = false,
  max = MAX_PHOTOS,
}: {
  photos: PickedPhoto[];
  onChange: (photos: PickedPhoto[]) => void;
  camera?: boolean;
  max?: number;
}) {
  const t = useTranslations("form");
  const errorText = useErrorText();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  // the newest list, for uploads that finish after a later change
  const latest = useRef(photos);
  useEffect(() => {
    latest.current = photos;
  });

  // =========================
  // UPLOAD
  // =========================
  const add = async (files: FileList | null) => {
    const list = Array.from(files ?? []).slice(0, max - photos.length);
    setUploading((n) => n + list.length);
    for (const file of list) {
      try {
        const body = new FormData();
        body.append("photo", file);
        const photo = await api<PickedPhoto>("/api/photos", { method: "POST", body });
        onChange([...latest.current, photo].slice(0, max));
      } catch (err) {
        alertError(errorText(err));
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (input.current) input.current.value = "";
  };

  const makeMain = (i: number) => onChange([photos[i]!, ...photos.filter((_, j) => j !== i)]);
  const remove = (i: number) => onChange(photos.filter((_, j) => j !== i));
  const free = max - photos.length - uploading;

  return (
    <div>
      <ul className="grid grid-cols-3 gap-2.5">
        {/* PICKED */}
        {photos.map((p, i) => (
          <li key={p.key} className="relative">
            <button type="button" onClick={() => makeMain(i)} className={cn("block aspect-square w-full overflow-hidden rounded-lg border-2", i === 0 ? "border-primary" : "border-transparent")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt="" className="size-full object-cover" />
            </button>
            {i === 0 && <span className="absolute bottom-1.5 left-1.5 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">{t("main")}</span>}
            <button type="button" onClick={() => remove(i)} aria-label={t("remove")} className="absolute -right-2 -top-2 grid size-8 place-items-center rounded-full border bg-card shadow">
              <X className="size-4" />
            </button>
          </li>
        ))}

        {/* UPLOADING */}
        {Array.from({ length: uploading }, (_, i) => (
          <li key={`u${i}`} className="grid aspect-square place-items-center rounded-lg bg-muted text-xs text-muted-foreground">
            <span className="flex flex-col items-center gap-1">
              <SpinnerGap className="size-5 animate-spin" />
              {t("uploading")}
            </span>
          </li>
        ))}

        {/* ADD */}
        {free > 0 && (
          <li>
            <button
              type="button"
              onClick={() => input.current?.click()}
              className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-input bg-card text-xs text-muted-foreground hover:border-primary"
            >
              {camera && photos.length === 0 ? <Camera className="size-6" /> : <Plus className="size-6" />}
              {photos.length === 0 ? t("addPhoto") : t("addMore", { n: free })}
            </button>
          </li>
        )}
      </ul>

      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        multiple={!camera}
        capture={camera ? "environment" : undefined}
        className="sr-only"
        onChange={(e) => add(e.target.files)}
      />
    </div>
  );
}
