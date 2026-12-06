"use client";

import { COLOUR_HEX, COLOURS, type Colour } from "@rokpet/core/posts/post.rules";
import { Check } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

// =========================
// COLOUR PICKER
// =========================
// Round swatches, pick one or more. The name is the button's label for screen readers.
export function ColourPicker({ label, value, onChange }: { label: string; value: Colour[]; onChange: (v: Colour[]) => void }) {
  const t = useTranslations("pet.colours");
  const toggle = (c: Colour) => onChange(value.includes(c) ? value.filter((v) => v !== c) : [...value, c]);

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-3">
        {COLOURS.map((c) => {
          const on = value.includes(c);
          return (
            <button
              key={c}
              type="button"
              aria-pressed={on}
              aria-label={t(c)}
              title={t(c)}
              onClick={() => toggle(c)}
              className={cn("grid size-11 place-items-center rounded-full border-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50", on ? "border-primary ring-2 ring-primary ring-offset-2" : "border-border")}
              style={{ backgroundColor: COLOUR_HEX[c] }}
            >
              {on && <Check className={cn("size-5", ["white", "cream"].includes(c) ? "text-foreground" : "text-white")} />}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
