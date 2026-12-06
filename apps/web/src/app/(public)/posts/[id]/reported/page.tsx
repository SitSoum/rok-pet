// (public)/posts/[id]/reported/page.tsx
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { BottomBar } from "@/components/feedback/BottomBar";
import { Note, SafetyNote } from "@/components/feedback/Note";
import { StateScreen } from "@/components/feedback/StateScreen";
import { MobilePage } from "@/components/layout/MobilePage";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";

// Report sent (deck page 10, screen 3)
export default async function ReportedPage() {
  const t = await getTranslations("report");

  return (
    <MobilePage>
      {/* HEADER */}
      <TopBar title={t("title")} backHref="/" />

      {/* STATE */}
      <StateScreen tone="done" title={t("sentTitle")} text={t("sentText")}>
        <Note>
          <SafetyNote />
        </Note>
      </StateScreen>

      {/* ACTIONS */}
      <BottomBar>
        <Button asChild size="cta">
          <Link href="/">{t("back")}</Link>
        </Button>
      </BottomBar>
    </MobilePage>
  );
}
