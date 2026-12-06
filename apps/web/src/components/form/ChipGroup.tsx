"use client";

import { pop } from "@/lib/motion";
import { cn } from "@/lib/utils";

// =========================
// CHIP GROUP
// =========================
// Tap-only choices (Dog / Cat, Male / Female / Not sure). Single choice by default;
// multiple for colours. Each chip is a 44 px tall button with aria-pressed.
type Option<V extends string> = { value: V; label: string };

export function ChipGroup<V extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label?: string;
  options: Option<V>[];
  value: V | null | undefined;
  onChange: (value: V) => void;
  className?: string;
}) {
  return (
    <fieldset className={className}>
      {label && <legend className="mb-1.5 text-sm font-medium">{label}</legend>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip key={o.value} pressed={value === o.value} onClick={() => onChange(o.value)}>
            {o.label}
          </Chip>
        ))}
      </div>
    </fieldset>
  );
}

export function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={(e) => {
        // picking (not un-picking) gives a small bounce
        if (!pressed) pop(e.currentTarget);
        onClick();
      }}
      className={cn(
        "h-11 rounded-full border px-4 text-sm transition-[color,background-color,border-color,scale] outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95 motion-reduce:transition-none",
        pressed ? "border-primary bg-primary font-semibold text-primary-foreground" : "border-border bg-card text-foreground hover:bg-secondary",
      )}
    >
      {children}
    </button>
  );
}
