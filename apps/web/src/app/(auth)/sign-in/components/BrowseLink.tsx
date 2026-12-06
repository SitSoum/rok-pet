import Link from "next/link";
import { getTranslations } from "next-intl/server";

export async function BrowseLink() {
  const t = await getTranslations("auth");
  return (
    <section className="mt-auto pt-10 text-center">
      {/* JUST LOOKING */}
      <Link href="/" className="inline-flex min-h-11 items-center text-sm font-semibold text-secondary-foreground">
        {t("browse")}
      </Link>
    </section>
  );
}
