"use client";

import { CaretDown, Check } from "@phosphor-icons/react";
import { countryOf, examplePhone, type CountryCode } from "@rokpet/core/accounts/phone";
import { useTranslations } from "next-intl";
import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { CountryOption } from "@/lib/countries";
import { cn } from "@/lib/utils";

// =========================
// PHONE FIELD
// =========================
// One outlined box: the country code on the left (a searchable list), the number on the right.
// The label rests inside the box and slides up into the border once the field is in use.
export function PhoneField({
  label,
  value,
  onChange,
  country,
  onCountryChange,
  countries: options,
  help,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  country: CountryCode;
  onCountryChange: (country: CountryCode) => void;
  countries: CountryOption[]; // from countryOptions() on the server
  help?: string;
  error?: string;
}) {
  const t = useTranslations("phone");
  const id = useId();
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState(false);
  const countryButton = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [restLeft, setRestLeft] = useState(88);

  // the resting label starts where the number starts, so measure the code button (+1 or +855)
  useLayoutEffect(() => {
    if (countryButton.current) setRestLeft(countryButton.current.offsetWidth + 13);
  }, [country]);

  const countries = useMemo(() => new Map(options.map((c) => [c.code, c])), [options]);
  const dial = countries.get(country)?.dial ?? "";
  const floated = focused || open || value !== "";

  // pasting "+66 81 ..." moves the picker to Thailand
  const type = (next: string) => {
    onChange(next);
    const detected = countryOf(next);
    if (detected && detected !== country) onCountryChange(detected);
  };

  return (
    <div className="space-y-1.5">
      <div className="relative">
        {/* BOX */}
        <div
          className={cn(
            "flex h-14 items-stretch rounded-lg border bg-card transition-colors",
            error ? "border-destructive" : focused || open ? "border-primary" : "border-input",
          )}
        >
          {/* COUNTRY */}
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <button
                ref={countryButton}
                type="button"
                aria-label={`${t("country")}: ${countries.get(country)?.name ?? country} +${dial}`}
                className="flex min-w-11 items-center gap-1 rounded-l-lg pr-2 pl-3 text-base font-semibold outline-none focus-visible:bg-muted"
              >
                +{dial}
                <CaretDown className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} />
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" sideOffset={6} className="font-new-look w-[min(20rem,calc(100vw-2rem))] p-0">
              <Command filter={matchCountry}>
                <CommandInput placeholder={t("searchCountry")} className="h-10 text-base" />
                <CommandList className="max-h-72">
                  <CommandEmpty>{t("noCountry")}</CommandEmpty>
                  {[...countries.values()].map((c) => (
                    <CommandItem
                      key={c.code}
                      value={c.code}
                      keywords={[c.name, c.english, c.dial, `+${c.dial}`]}
                      onSelect={() => {
                        onCountryChange(c.code);
                        setOpen(false);
                        input.current?.focus();
                      }}
                      className="min-h-11 gap-3"
                    >
                      <span className="flex-1">{c.name}</span>
                      <span className="text-muted-foreground tabular-nums">+{c.dial}</span>
                      <Check className={cn("size-4", c.code === country ? "opacity-100" : "opacity-0")} />
                    </CommandItem>
                  ))}
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

          {/* DIVIDER */}
          <span aria-hidden className="my-3 w-px bg-border" />

          {/* NUMBER */}
          <input
            ref={input}
            id={id}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={value}
            onChange={(e) => type(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={floated ? examplePhone(country) : ""}
            aria-invalid={!!error || undefined}
            aria-describedby={error || help ? `${id}-msg` : undefined}
            className="min-w-0 flex-1 rounded-r-lg bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground/60"
          />
        </div>

        {/* LABEL: inside the box at rest, on the border when in use */}
        <label
          htmlFor={id}
          style={{ transform: floated ? `translate(${10 - restLeft}px, calc(-50% - 1.75rem)) scale(0.8)` : "translate(0, -50%)", left: restLeft }}
          className={cn(
            "pointer-events-none absolute top-1/2 origin-left bg-card px-1 text-base whitespace-nowrap transition-[transform,color] duration-200 ease-out motion-reduce:transition-none",
            error ? "text-destructive" : floated && (focused || open) ? "text-primary" : "text-muted-foreground",
          )}
        >
          {label}
        </label>
      </div>

      {/* HELP OR ERROR */}
      {(error || help) && (
        <p id={`${id}-msg`} role={error ? "alert" : undefined} className={cn("px-1 text-sm", error ? "text-destructive" : "text-xs text-muted-foreground")}>
          {error || help}
        </p>
      )}
    </div>
  );
}

// Plain "contains" search on the name (either language), the letters code or the calling code,
// so "thai" finds Thailand only, and "855" or "+855" finds Cambodia
function matchCountry(value: string, search: string, keywords?: string[]): number {
  const q = search.trim().toLowerCase().replace(/^\+/, "");
  if (!q) return 1;
  return [value, ...(keywords ?? [])].some((k) => k.toLowerCase().replace(/^\+/, "").includes(q)) ? 1 : 0;
}
