// (public)/page.tsx
import { searchPosts } from "@rokpet/core/posts/post.service";
import { MobilePage } from "@/components/layout/MobilePage";
import { readFilters } from "@/lib/filters";
import { HomeHeader } from "./components/HomeHeader";
import { NearbyList } from "./components/NearbyList";
import { QuickActions } from "./components/QuickActions";

// Home only places the sections (deck page 1, screen 1)
export default async function HomePage({ searchParams }: PageProps<"/">) {
  const filters = readFilters(await searchParams);
  const result = await searchPosts(filters);

  return (
    <MobilePage withTabs width="feed">
      {/* HEADER */}
      <HomeHeader />

      {/* QUICK ACTIONS */}
      <QuickActions />

      {/* NEARBY LIST */}
      <NearbyList filters={filters} result={result} />
    </MobilePage>
  );
}
