import type { ListFilters } from "@rokpet/core/posts/post.rules";
import { CaretLeft } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LinkTabs } from "@/components/pets/LinkTabs";
import { SearchBox } from "@/components/pets/SearchBox";
import { filtersHref } from "@/lib/filters";

export async function SearchHeader({ filters }: { filters: ListFilters }) {
  const t = await getTranslations();

  return (
    <header className="sticky top-0 z-20 md:static">
      {/* SEARCH */}
      <div className="flex items-center gap-1 bg-primary px-2 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:bg-transparent md:px-0 md:pt-0">
        <Link href="/" aria-label={t("common.back")} className="grid size-11 shrink-0 place-items-center rounded-full text-primary-foreground hover:bg-white/10 md:text-foreground md:hover:bg-muted">
          <CaretLeft className="size-6" />
        </Link>
        <div className="flex-1">
          <SearchBox defaultValue={filters.q} className="md:ring-1 md:ring-border" />
        </div>
      </div>

      {/* KIND */}
      <LinkTabs
        tabs={[
          { href: filtersHref("/search", filters, { kind: undefined }), label: t("search.all"), active: !filters.kind },
          { href: filtersHref("/search", filters, { kind: "lost" }), label: t("search.lost"), active: filters.kind === "lost" },
          { href: filtersHref("/search", filters, { kind: "found" }), label: t("search.found"), active: filters.kind === "found" },
        ]}
      />
    </header>
  );
}
