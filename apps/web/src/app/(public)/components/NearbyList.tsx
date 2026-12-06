import type { ListFilters } from "@rokpet/core/posts/post.rules";
import type { PostCard } from "@rokpet/core/posts/post.view";
import { SlidersHorizontal } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LinkTabs } from "@/components/pets/LinkTabs";
import { LoadMore } from "@/components/pets/LoadMore";
import { LocateButton } from "@/components/pets/LocateButton";
import { PetGrid } from "@/components/pets/PetCard";
import { filtersHref } from "@/lib/filters";

// Nearby or newest, lost and found together. No reward sort: every pet counts the same.
export async function NearbyList({ filters, result }: { filters: ListFilters; result: { posts: PostCard[]; hasMore: boolean; total: number } }) {
  const t = await getTranslations("home");

  return (
    <section className="mt-3 md:mt-6">
      {/* TABS */}
      <div className="flex items-center justify-between bg-card pr-2 md:rounded-xl md:px-2">
        <LinkTabs
          className="border-b-0"
          tabs={[
            { href: filtersHref("/", filters, { sort: "nearest" }), label: t("nearby"), active: filters.sort === "nearest" },
            { href: filtersHref("/", filters, { sort: "newest" }), label: t("newest"), active: filters.sort === "newest" },
          ]}
        />
        <Link href={filtersHref("/search", filters)} className="flex min-h-11 items-center gap-1 px-2 text-sm text-muted-foreground">
          <SlidersHorizontal className="size-4" />
          {t("filter")}
        </Link>
      </div>

      {/* LOCATION */}
      <div className="flex items-center justify-between px-4 pt-1 md:px-1 md:pt-3">
        <LocateButton />
        <span className="text-xs text-muted-foreground">{t("count", { count: result.total })}</span>
      </div>

      {/* LIST */}
      <div className="@container px-3 pb-4 pt-1 md:px-0">
        {result.posts.length === 0 ? (
          <EmptyState title={t("emptyTitle")} text={t("emptyText")}>
            <Button asChild size="cta">
              <Link href="/post/found">{t("quickFound")}</Link>
            </Button>
          </EmptyState>
        ) : (
          <>
            <PetGrid posts={result.posts} />
            <LoadMore filters={filters} firstHasMore={result.hasMore} />
          </>
        )}
      </div>
    </section>
  );
}
