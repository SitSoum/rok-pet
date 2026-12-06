"use client";

import { type Colour, type ListFilters } from "@rokpet/core/posts/post.rules";
import { SlidersHorizontal } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ChipGroup } from "@/components/form/ChipGroup";
import { ColourPicker } from "@/components/form/ColourPicker";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { filtersHref } from "@/lib/filters";

type Draft = Pick<ListFilters, "petType" | "sex" | "withinKm" | "since" | "colour">;

// =========================
// FILTER SHEET
// =========================
// Bottom sheet with tap-only choices. Nothing about rewards: every lost pet counts the same.
export function FilterSheet({ filters }: { filters: ListFilters }) {
  const t = useTranslations();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(filters);
  const set = (change: Partial<Draft>) => setDraft((d) => ({ ...d, ...change }));
  const any = { value: "any" as const, label: t("search.any") };

  // =========================
  // APPLY
  // =========================
  const apply = () => {
    router.push(filtersHref("/search", filters, draft));
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={(o) => (setOpen(o), o && setDraft(filters))}>
      <SheetTrigger asChild>
        <Button variant="brandOutline" className="h-9 rounded-full px-3.5">
          <SlidersHorizontal />
          {t("search.filters")}
        </Button>
      </SheetTrigger>

      <SheetContent side="bottom" className="mx-auto max-h-[90dvh] max-w-md overflow-y-auto rounded-t-2xl">
        {/* HEADER */}
        <SheetHeader className="flex-row items-center justify-between">
          <SheetTitle>{t("search.filters")}</SheetTitle>
          <button type="button" onClick={() => setDraft({})} className="mr-8 min-h-11 px-2 text-sm font-semibold text-secondary-foreground">
            {t("search.reset")}
          </button>
        </SheetHeader>

        {/* CHOICES */}
        <div className="space-y-5 px-4">
          <ChipGroup
            label={t("search.type")}
            value={draft.petType ?? "any"}
            onChange={(v) => set({ petType: v === "any" ? undefined : v })}
            options={[any, { value: "dog", label: t("pet.dog") }, { value: "cat", label: t("pet.cat") }]}
          />
          <ChipGroup
            label={t("search.sex")}
            value={draft.sex ?? "any"}
            onChange={(v) => set({ sex: v === "any" ? undefined : v })}
            options={[any, { value: "male", label: t("pet.male") }, { value: "female", label: t("pet.female") }]}
          />
          <ChipGroup
            label={t("search.distance")}
            value={draft.withinKm ? String(draft.withinKm) : "any"}
            onChange={(v) => set({ withinKm: v === "any" ? undefined : Number(v) })}
            options={[any, ...[1, 3, 5, 10].map((n) => ({ value: String(n), label: t("search.km", { n }) }))]}
          />
          <ChipGroup
            label={t("search.date")}
            value={draft.since ?? "any"}
            onChange={(v) => set({ since: v === "any" ? undefined : v })}
            options={[any, { value: "today", label: t("search.today") }, { value: "week", label: t("search.week") }, { value: "month", label: t("search.month") }]}
          />
          <ColourPicker
            label={t("search.colour")}
            value={draft.colour ? [draft.colour] : []}
            onChange={(v: Colour[]) => set({ colour: v.find((c) => c !== draft.colour) })}
          />
        </div>

        {/* APPLY */}
        <div className="p-4">
          <Button size="cta" onClick={apply}>
            {t("search.show")}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
