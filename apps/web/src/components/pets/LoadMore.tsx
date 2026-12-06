"use client";

import type { PostCard } from "@rokpet/core/posts/post.view";
import type { ListFilters } from "@rokpet/core/posts/post.rules";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { PetGridSkeleton } from "@/components/feedback/Skeletons";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { filtersHref } from "@/lib/filters";
import { PetCard } from "./PetCard";

// =========================
// LOAD MORE
// =========================
// Page 1 comes from the server. The next pages load on their own as the person scrolls near the
// end of the list (20 at a time), with grey cards while they come. If a page fails, a button
// lets them try again; at the very end a short line says that is everything.
type Page = { posts: PostCard[]; hasMore: boolean };

export function LoadMore({ filters, firstHasMore }: { filters: ListFilters; firstHasMore: boolean }) {
  const t = useTranslations("common");
  const end = useRef<HTMLDivElement>(null);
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
  const load = () => (query.data ? query.fetchNextPage() : query.refetch());

  // =========================
  // LOAD WHEN THE END COMES CLOSE
  // =========================
  // Starts a little before the last card is on screen, so new cards are usually there in time
  const busy = query.isFetching;
  const failed = query.isError;
  useEffect(() => {
    const el = end.current;
    if (!el || !canLoad || busy || failed) return;
    const watcher = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && void load(), { rootMargin: "600px 0px" });
    watcher.observe(el);
    return () => watcher.disconnect();
    // load changes every render; the flags above decide when to watch again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canLoad, busy, failed, loaded.length]);

  return (
    <>
      {loaded.length > 0 && (
        <div className="@container">
          <ul className="mt-2.5 grid grid-cols-2 gap-2.5 @xl:grid-cols-3 @3xl:grid-cols-4 @5xl:grid-cols-5 @xl:gap-4">
            {loaded.map((p) => (
              <li key={p.id} className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300">
                <PetCard post={p} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* LOADING: grey cards where the next ones will be */}
      {busy && (
        <div className="@container">
          <PetGridSkeleton count={4} className="mt-2.5" />
        </div>
      )}

      {/* FAILED: try again */}
      {failed && !busy && (
        <Button variant="brandOutline" size="cta" className="mt-4" onClick={() => void load()}>
          {t("tryAgain")}
        </Button>
      )}

      {/* THE END */}
      {!canLoad && loaded.length > 0 && <p className="mt-4 text-center text-xs text-muted-foreground">{t("allShown")}</p>}

      <div ref={end} aria-hidden className="h-px" />
    </>
  );
}
