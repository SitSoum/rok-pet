// (public)/page.tsx
import { HomeHeader } from "./components/HomeHeader";
import { NearbyEmpty } from "./components/NearbyEmpty";

// Home only places the sections
export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-md">
      {/* HEADER */}
      <HomeHeader />

      {/* NEARBY LIST */}
      <NearbyEmpty />
    </main>
  );
}
