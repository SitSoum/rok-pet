"use client";

import { MAX_PHOTOS } from "@rokpet/core/shared/rules";
import { Camera, Plus, X } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { alertError } from "@/lib/alert";
import { ApiError, uploadWithProgress } from "@/lib/api";
import { useErrorText } from "@/lib/errorText";
import { cn } from "@/lib/utils";
import { UploadRing } from "./UploadRing";

export type PickedPhoto = { key: string; url: string };

// A photo on its way up: shown at once from the device, dimmed, with the ring over it
type Sending = { id: string; preview: string; progress: number; state: "sending" | "done"; abort: () => void };

// =========================
// PHOTO PICKER
// =========================
// Up to 3 photos. Each one uploads at once (the server shrinks it and drops GPS data), shown
// straight away from the device with a ring that fills; a check mark when it is safe on the server.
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
  const [sending, setSending] = useState<Sending[]>([]);
  const uploading = sending.length;
  // the newest list, for uploads that finish after a later change
  const latest = useRef(photos);
  useEffect(() => {
    latest.current = photos;
  });

  // =========================
  // UPLOAD
  // =========================
  const patch = (id: string, change: Partial<Sending>) => setSending((all) => all.map((s) => (s.id === id ? { ...s, ...change } : s)));
  const drop = (id: string) =>
    setSending((all) => {
      const gone = all.find((s) => s.id === id);
      if (gone) URL.revokeObjectURL(gone.preview);
      return all.filter((s) => s.id !== id);
    });

  const send = async (file: File) => {
    const id = crypto.randomUUID();
    const body = new FormData();
    body.append("photo", file);
    const upload = uploadWithProgress<PickedPhoto>("/api/photos", body, (progress) => patch(id, { progress }));
    setSending((all) => [...all, { id, preview: URL.createObjectURL(file), progress: 0, state: "sending", abort: upload.abort }]);
    try {
      const photo = await upload.done;
      // have the server's copy ready before it takes the preview's place, so nothing flickers
      await preload(photo.url);
      patch(id, { state: "done", progress: 1 });
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      await new Promise((r) => setTimeout(r, still ? 400 : 1200)); // check mark, then the fade
      onChange([...latest.current, photo].slice(0, max));
    } catch (err) {
      if (!(err instanceof ApiError && err.code === "cancelled")) alertError(errorText(err));
    } finally {
      drop(id);
    }
  };

  const add = (files: FileList | null) => {
    const list = Array.from(files ?? []).slice(0, max - photos.length - uploading);
    for (const file of list) void send(file);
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
        {sending.map((s) => (
          <li key={s.id} className="relative aspect-square overflow-hidden rounded-lg bg-muted" aria-busy={s.state === "sending"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.preview} alt="" className="size-full object-cover" />
            <UploadRing progress={s.progress} state={s.state} onCancel={s.abort} cancelLabel={t("cancelUpload")} />
            <span className="sr-only" role="status">
              {s.state === "done" ? t("uploaded") : `${t("uploading")} ${Math.round(s.progress * 100)}%`}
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

// Load an image fully before showing it
function preload(url: string): Promise<void> {
  const img = new Image();
  img.src = url;
  return img.decode().catch(() => undefined);
}
