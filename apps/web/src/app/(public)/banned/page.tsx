// (public)/banned/page.tsx
import { getTranslations } from "next-intl/server";
import { StateScreen } from "@/components/feedback/StateScreen";
import { MobilePage } from "@/components/layout/MobilePage";

// A banned person lands here instead of posting
export default async function BannedPage() {
  const t = await getTranslations("auth");
  return (
    <MobilePage>
      <StateScreen tone="no" title={t("bannedTitle")} text={t("bannedText")} />
    </MobilePage>
  );
}
