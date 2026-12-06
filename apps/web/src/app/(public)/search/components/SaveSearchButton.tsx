import type { ListFilters } from "@rokpet/core/posts/post.rules";
import { BellPlus } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { filtersHref } from "@/lib/filters";

// Opens the "Email me new matches" screen with these filters (saved searches, step 7)
export async function SaveSearchButton({ filters }: { filters: ListFilters }) {
  const t = await getTranslations("search");
  return (
    <Button asChild variant="ghost" size="cta" className="text-secondary-foreground">
      <Link href={filtersHref("/saved/new", filters)}>
        <BellPlus />
        {t("saveSearch")}
      </Link>
    </Button>
  );
}
