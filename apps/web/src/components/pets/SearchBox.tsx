import { Camera, MagnifyingGlass } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { getTranslations } from "next-intl/server";

// =========================
// SEARCH BOX
// =========================
// Plain GET form to /search, so it works before any script loads. Camera opens photo search.
export async function SearchBox({ defaultValue, className }: { defaultValue?: string; className?: string }) {
  const t = await getTranslations("home");
  return (
    <form action="/search" role="search" className={cn("flex h-12 items-center gap-1 rounded-full bg-card pl-4 pr-1.5 text-foreground", className)}>
      <MagnifyingGlass className="size-4 shrink-0 text-muted-foreground" />
      <input
        name="q"
        defaultValue={defaultValue}
        placeholder={t("searchPlaceholder")}
        aria-label={t("search")}
        className="h-full min-w-0 flex-1 bg-transparent px-1.5 text-base outline-none placeholder:text-muted-foreground"
      />
      <Link href="/search/photo" aria-label={t("photoSearch")} className="grid size-10 place-items-center rounded-full bg-secondary text-secondary-foreground">
        <Camera className="size-5" />
      </Link>
    </form>
  );
}
