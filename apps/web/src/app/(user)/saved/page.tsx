// (user)/saved/page.tsx
import { listMySavedSearches } from "@rokpet/core/alerts/savedSearch.service";
import { Camera } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/feedback/EmptyState";
import { MobilePage } from "@/components/layout/MobilePage";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { requireViewer } from "@/lib/viewer";
import { SavedRow } from "./components/SavedRow";

// Saved searches: email on or off, when it stops, delete (deck page 6, screen 5)
export default async function SavedSearchesPage() {
  const viewer = await requireViewer("/saved");
  const t = await getTranslations("saved");
  const list = await listMySavedSearches(viewer);

  return (
    <MobilePage withTabs width="feed">
      <TopBar title={t("title")} backHref="/me" />

      {list.length === 0 ? (
        <EmptyState title={t("emptyTitle")} text={t("emptyText")} />
      ) : (
        <ul className="space-y-2.5 p-3">
          {list.map((s) => (
            <li key={s.id}>
              <SavedRow search={s} />
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-3 px-4 pb-6">
        <p className="text-xs text-muted-foreground">{t("stopNote")}</p>
        <Button asChild size="cta" variant="brandOutline">
          <Link href="/search/photo">
            <Camera className="size-5" />
            {t("newPhotoSearch")}
          </Link>
        </Button>
      </div>
    </MobilePage>
  );
}
