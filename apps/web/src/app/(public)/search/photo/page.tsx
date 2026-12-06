// (public)/search/photo/page.tsx
import { getTranslations } from "next-intl/server";
import { MobilePage } from "@/components/layout/MobilePage";
import { TopBar } from "@/components/layout/TopBar";
import { getViewer } from "@/lib/viewer";
import { PhotoSearch } from "./components/PhotoSearch";

// Search by photo: closest look first, then "Email me new matches" (deck page 6, screens 2 and 3)
export default async function PhotoSearchPage() {
  const t = await getTranslations("photoSearch");
  const viewer = await getViewer();
  return (
    <MobilePage withTabs width="feed">
      <TopBar title={t("title")} backHref="/" />
      <PhotoSearch signedIn={!!viewer} />
    </MobilePage>
  );
}
