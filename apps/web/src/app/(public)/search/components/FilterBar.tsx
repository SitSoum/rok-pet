import type { ListFilters } from "@rokpet/core/posts/post.rules";
import { X } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { filtersHref } from "@/lib/filters";
import { FilterSheet } from "./FilterSheet";

// Active filters as removable chips, then the Filters button
export async function FilterBar({ filters, total }: { filters: ListFilters; total: number }) {
  const t = await getTranslations();

  const chips: { label: string; without: Partial<ListFilters> }[] = [];
  if (filters.petType) chips.push({ label: t(`pet.${filters.petType}`), without: { petType: undefined } });
  if (filters.sex) chips.push({ label: t(`pet.${filters.sex}`), without: { sex: undefined } });
  if (filters.withinKm) chips.push({ label: t("search.km", { n: filters.withinKm }), without: { withinKm: undefined } });
  if (filters.since) chips.push({ label: t(`search.${filters.since}`), without: { since: undefined } });
  if (filters.colour) chips.push({ label: t(`pet.colours.${filters.colour}`), without: { colour: undefined } });

  return (
    <section className="bg-card px-3 pb-3 pt-2">
      <div className="flex flex-wrap items-center gap-2">
        {/* ACTIVE */}
        {chips.map((c) => (
          <Link key={c.label} href={filtersHref("/search", filters, c.without)} replace className="inline-flex h-9 items-center gap-1 rounded-full bg-primary pl-3 pr-2 text-sm text-primary-foreground">
            {c.label}
            <X className="size-4" aria-label={t("common.close")} />
          </Link>
        ))}

        {/* OPEN SHEET */}
        <FilterSheet filters={filters} />
      </div>

      {/* COUNT AND SORT */}
      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>{t("home.count", { count: total })}</span>
        <Link href={filtersHref("/search", filters, { sort: filters.sort === "newest" ? "nearest" : "newest" })} replace className="flex min-h-9 items-center font-semibold text-secondary-foreground">
          {filters.sort === "newest" ? t("search.newest") : t("search.nearest")}
        </Link>
      </div>
    </section>
  );
}
