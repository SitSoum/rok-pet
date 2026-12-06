import { getTranslations } from "next-intl/server";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { SearchBox } from "@/components/pets/SearchBox";

export async function HomeHeader() {
  const t = await getTranslations("common");

  return (
    <header className="bg-primary px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] text-primary-foreground">
      {/* TOP */}
      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-xl font-bold">{t("appName")}</h1>

        {/* LANGUAGE */}
        <LanguageSwitch />
      </div>

      {/* SEARCH */}
      <SearchBox />
    </header>
  );
}
