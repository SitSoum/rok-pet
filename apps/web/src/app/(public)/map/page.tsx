// (public)/map/page.tsx
import { MobilePage } from "@/components/layout/MobilePage";
import { MapScreen } from "./components/MapScreen";

// Map only places the section (deck page 9, screens 1 and 2)
export default function MapPage() {
  return (
    <MobilePage withTabs width="full" className="pb-0">
      {/* MAP */}
      <MapScreen />
    </MobilePage>
  );
}
