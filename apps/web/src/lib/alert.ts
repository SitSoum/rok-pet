"use client";

import Swal from "sweetalert2";

// =========================
// ALERTS
// =========================
// One look for every "done" and every "that did not work": a SweetAlert2 popup in the site's
// colours and font. Success closes by itself; an error waits for "OK" so it is not missed.

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const okText = () => (document.documentElement.lang === "km" ? "យល់ព្រម" : "OK");

const base = () =>
  Swal.mixin({
    buttonsStyling: false,
    customClass: {
      popup: "rounded-2xl! font-sans! p-6!",
      title: "text-lg! font-semibold! text-foreground!",
      htmlContainer: "text-sm! text-muted-foreground!",
      confirmButton: "inline-flex h-12 min-w-32 items-center justify-center rounded-full bg-primary px-6 text-base font-semibold text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
      timerProgressBar: "bg-primary/40!",
    },
    // the popup sits above any open dialog and stays clickable
    didOpen: (popup) => {
      const container = popup.parentElement;
      if (container) container.style.pointerEvents = "auto";
    },
    ...(reduced() ? { showClass: { popup: "" }, hideClass: { popup: "" } } : {}),
  });

// "Saved", "Copied": a tick, then it closes by itself
export function alertSuccess(title: string, text?: string) {
  return base().fire({
    icon: "success",
    iconColor: "var(--found)",
    titleText: title, // plain text, never read as HTML
    text,
    timer: 1800,
    timerProgressBar: !reduced(),
    showConfirmButton: false,
  });
}

// "Could not send": a cross and an OK button
export function alertError(title: string, text?: string) {
  return base().fire({
    icon: "error",
    iconColor: "var(--destructive)",
    titleText: title, // plain text, never read as HTML
    text,
    confirmButtonText: okText(),
  });
}
