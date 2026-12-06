import type { ListFilters } from "@rokpet/core/posts/post.rules";
import type { PostCard } from "@rokpet/core/posts/post.view";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadMore } from "@/components/pets/LoadMore";
import { PetGrid } from "@/components/pets/PetCard";
import { Button } from "@/components/ui/button";
import { filtersHref, hasFilters } from "@/lib/filters";
import { SaveSearchButton } from "./SaveSearchButton";

export async function SearchResults({ filters, result }: { filters: ListFilters; result: { posts: PostCard[]; hasMore: boolean } }) {
  const t = await getTranslations("search");

  // =========================
  // EMPTY
  // =========================
  // Say why, and offer a wider search or a clean start (deck page 10, screen 5)
  if (result.posts.length === 0) {
    return (
      <EmptyState title={t("emptyTitle")} text={t("emptyText")}>
        {filters.withinKm && filters.withinKm < 5 && (
          <Button asChild size="cta">
            <Link href={filtersHref("/search", filters, { withinKm: 5 })}>{t("widen")}</Link>
          </Button>
        )}
        {hasFilters(filters) && (
          <Button asChild size="cta" variant="brandOutline">
            <Link href="/search">{t("clear")}</Link>
          </Button>
        )}
        <SaveSearchButton filters={filters} />
      </EmptyState>
    );
  }

  return (
    <section className="px-3 py-3">
      <PetGrid posts={result.posts} />
      <LoadMore filters={filters} firstHasMore={result.hasMore} />
      <div className="mt-4">
        <SaveSearchButton filters={filters} />
      </div>
    </section>
  );
}
