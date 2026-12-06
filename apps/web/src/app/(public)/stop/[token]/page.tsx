// (public)/stop/[token]/page.tsx
import { stopAlertsByToken } from "@rokpet/core/alerts/savedSearch.service";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { StateScreen } from "@/components/feedback/StateScreen";
import { MobilePage } from "@/components/layout/MobilePage";
import { Button } from "@/components/ui/button";

// The "stop alerts" link in every alert email: one click, no sign-in (FR-20, NFR-7)
export default async function StopAlertsPage({ params }: PageProps<"/stop/[token]">) {
  const { token } = await params;
  const ok = await stopAlertsByToken(token);
  if (!ok) notFound();
  const t = await getTranslations();

  return (
    <MobilePage>
      <StateScreen tone="done" title={t("saved.stoppedTitle")} text={t("saved.stoppedText")}>
        <Button asChild size="cta" variant="brandOutline">
          <Link href="/">{t("nav.home")}</Link>
        </Button>
      </StateScreen>
    </MobilePage>
  );
}
