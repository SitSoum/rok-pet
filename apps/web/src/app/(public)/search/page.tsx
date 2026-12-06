// (public)/search/page.tsx
import { searchPosts } from "@rokpet/core/posts/post.service";
import { MobilePage } from "@/components/layout/MobilePage";
import { readFilters } from "@/lib/filters";
import { FilterBar } from "./components/FilterBar";
import { SearchHeader } from "./components/SearchHeader";
import { SearchResults } from "./components/SearchResults";

// Search only places the sections (deck page 2)
export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const filters = readFilters(await searchParams);
  const result = await searchPosts(filters);

  return (
    <MobilePage withTabs width="feed">
      {/* HEADER */}
      <SearchHeader filters={filters} />

      {/* FILTERS */}
      <FilterBar filters={filters} total={result.total} />

      {/* RESULTS */}
      <SearchResults filters={filters} result={result} />
    </MobilePage>
  );
}
