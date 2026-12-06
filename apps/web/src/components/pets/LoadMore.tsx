"use client";

import type { PostCard } from "@rokpet/core/posts/post.view";
import type { ListFilters } from "@rokpet/core/posts/post.rules";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { filtersHref } from "@/lib/filters";
import { PetCard } from "./PetCard";

// =========================
// LOAD MORE
// =========================
// Page 1 comes from the server. Later pages load here, with the same filters.
type Page = { posts: PostCard[]; hasMore: boolean };

export function LoadMore({ filters, firstHasMore }: { filters: ListFilters; firstHasMore: boolean }) {
  const t = useTranslations("common");
  const query = useInfiniteQuery({
    queryKey: ["posts", filters],
    queryFn: ({ pageParam }) => {
      const base = filtersHref("/api/posts", filters);
      return api<Page>(`${base}${base.includes("?") ? "&" : "?"}page=${pageParam}`);
    },
    initialPageParam: 2,
    getNextPageParam: (last, all) => (last.hasMore ? all.length + 2 : undefined),
    enabled: false,
  });

  const loaded = query.data?.pages.flatMap((p) => p.posts) ?? [];
  const canLoad = query.data ? query.hasNextPage : firstHasMore;

  return (
    <>
      {loaded.length > 0 && (
        <ul className="mt-2.5 grid grid-cols-2 gap-2.5">
          {loaded.map((p) => (
            <li key={p.id}>
              <PetCard post={p} />
            </li>
          ))}
        </ul>
      )}
      {canLoad && (
        <Button variant="brandOutline" size="cta" className="mt-4" disabled={query.isFetching} onClick={() => (query.data ? query.fetchNextPage() : query.refetch())}>
          {query.isFetching ? t("loading") : t("more")}
        </Button>
      )}
    </>
  );
}
