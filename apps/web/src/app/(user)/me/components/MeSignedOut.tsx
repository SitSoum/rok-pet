import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { Button } from "@/components/ui/button";

export async function MeSignedOut() {
  const t = await getTranslations();
  return (
    <EmptyState title={t("me.signInTitle")} text={t("me.signInText")} className="pt-24">
      <Button asChild size="cta">
        <Link href="/sign-in?next=/me">{t("common.signIn")}</Link>
      </Button>
      <div className="flex justify-center pt-4">
        <LanguageSwitch className="border" />
      </div>
    </EmptyState>
  );
}
