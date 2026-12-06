// (public)/saved/new/page.tsx
import { savedFilters } from "@rokpet/core/alerts/savedSearch.rules";
import { getTranslations } from "next-intl/server";
import { SaveAlertForm } from "@/components/alerts/SaveAlertForm";
import { filterWords } from "@/components/alerts/filterWords";
import { MobilePage } from "@/components/layout/MobilePage";
import { TopBar } from "@/components/layout/TopBar";
import { filtersHref, readFilters } from "@/lib/filters";
import { getViewer } from "@/lib/viewer";

// "Email me new matches" for the search the person was looking at (deck page 6, screen 4)
export default async function NewSavedSearchPage({ searchParams }: PageProps<"/saved/new">) {
  const list = readFilters(await searchParams);
  const filters = savedFilters.parse(list);
  const viewer = await getViewer();
  const t = await getTranslations();

  return (
    <MobilePage>
      <TopBar title={t("saved.saveTitle")} backHref={filtersHref("/search", list)} />
      <div className="space-y-4 p-4">
        <p className="text-base font-semibold">{filterWords(filters, t as never)}</p>
        <SaveAlertForm filters={filters} signedIn={!!viewer} />
      </div>
    </MobilePage>
  );
}
