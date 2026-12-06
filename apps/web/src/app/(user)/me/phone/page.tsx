// (user)/me/phone/page.tsx
import { formatPhone } from "@rokpet/core/accounts/phone";
import { getLocale, getTranslations } from "next-intl/server";
import { MobilePage } from "@/components/layout/MobilePage";
import { TopBar } from "@/components/layout/TopBar";
import { countryOptions } from "@/lib/countries";
import { requireViewer } from "@/lib/viewer";
import { PhoneCheck } from "./components/PhoneCheck";

// Phone check through the Telegram bot (deck pages 14 and 15). Asked once per account.
export default async function PhonePage({ searchParams }: PageProps<"/me/phone">) {
  const { next } = await searchParams;
  const backTo = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/me";
  const viewer = await requireViewer(`/me/phone?next=${encodeURIComponent(backTo)}`);
  const t = await getTranslations("phone");
  const verified = viewer.phoneVerified && !!viewer.phoneNumber;

  return (
    <MobilePage className="font-new-look">
      {/* HEADER */}
      <TopBar title={t("title")} backHref={backTo} />

      {/* CHECK */}
      <PhoneCheck
        backTo={backTo}
        verifiedPhone={verified ? formatPhone(viewer.phoneNumber!) : null}
        botName={process.env.TELEGRAM_BOT_USERNAME ?? "RokPetBot"}
        countries={verified ? [] : countryOptions(await getLocale())}
      />
    </MobilePage>
  );
}
