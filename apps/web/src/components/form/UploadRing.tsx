"use client";

import { X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

// =========================
// UPLOAD RING
// =========================
// Like a chat app: a ring that fills as the photo goes up and turns slowly while it waits.
// When the server has the photo, a check mark draws itself where the ring was, then the whole
// thing fades away and leaves the photo. Tapping the ring cancels.
const R = 20;
const LENGTH = 2 * Math.PI * R;

export function UploadRing({ progress, state, onCancel, cancelLabel }: { progress: number; state: "sending" | "done"; onCancel: () => void; cancelLabel: string }) {
  // never quite empty, so there is always something turning
  const shown = Math.max(0.06, Math.min(progress, 1));

  return (
    <div className={cn("absolute inset-0 grid place-items-center bg-black/35 transition-opacity duration-300", state === "done" && "upload-done")}>
      {state === "sending" ? (
        <button type="button" onClick={onCancel} aria-label={cancelLabel} className="relative grid size-14 place-items-center rounded-full bg-black/45 text-white">
          <svg viewBox="0 0 48 48" className="absolute inset-0 size-14 motion-safe:animate-[spin_1.6s_linear_infinite]" aria-hidden>
            <circle cx="24" cy="24" r={R} fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
            <circle
              cx="24"
              cy="24"
              r={R}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={LENGTH}
              strokeDashoffset={LENGTH * (1 - shown)}
              transform="rotate(-90 24 24)"
              className="transition-[stroke-dashoffset] duration-300 ease-out"
            />
          </svg>
          <X weight="bold" className="size-5" />
        </button>
      ) : (
        <span className="grid size-14 place-items-center rounded-full bg-found text-white motion-safe:animate-in motion-safe:zoom-in-75 motion-safe:duration-200">
          <svg viewBox="0 0 24 24" className="size-7" aria-hidden>
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="upload-check" />
          </svg>
        </span>
      )}
    </div>
  );
}
