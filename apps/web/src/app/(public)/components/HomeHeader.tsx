import { getTranslations } from "next-intl/server";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { SearchBox } from "@/components/pets/SearchBox";

export async function HomeHeader() {
  const t = await getTranslations("common");

  return (
    <header className="bg-primary px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] text-primary-foreground md:rounded-2xl md:px-8 md:py-8">
      {/* TOP (phones; from a tablet up the side bar has the name and language) */}
      <div className="mb-3 flex items-center justify-between md:hidden">
        <h1 className="text-xl font-bold">{t("appName")}</h1>

        {/* LANGUAGE */}
        <LanguageSwitch />
      </div>

      {/* SEARCH: from a tablet up a short line above it */}
      <div>
        <p className="mb-4 hidden text-2xl font-bold md:block lg:text-3xl">{t("tagline")}</p>
        <SearchBox />
      </div>
    </header>
  );
}
