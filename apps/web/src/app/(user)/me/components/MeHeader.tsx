import { formatPhone } from "@rokpet/core/accounts/phone";
import type { Viewer } from "@rokpet/core/shared/viewer";
import { CheckCircle } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

export async function MeHeader({ viewer }: { viewer: Viewer }) {
  const t = await getTranslations("me");

  return (
    <header className="bg-primary px-4 pb-6 pt-[max(1.5rem,env(safe-area-inset-top))] text-primary-foreground md:rounded-2xl md:px-6 md:py-6">
      <div className="flex items-center gap-4">
        {/* AVATAR */}
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-card text-2xl font-bold text-primary">{viewer.name.charAt(0).toUpperCase()}</span>

        {/* NAME */}
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold">{viewer.name}</p>
          <p className="text-sm text-white/90">{t("signedInGoogle")}</p>

          {/* PHONE */}
          {viewer.phoneVerified && viewer.phoneNumber ? (
            <span className="mt-1.5 inline-flex h-7 items-center gap-1 rounded-full bg-card px-2.5 text-xs font-semibold text-found">
              <CheckCircle className="size-3.5" />
              {t("phoneVerified")} {formatPhone(viewer.phoneNumber)}
            </span>
          ) : (
            <Link href="/me/phone" className="mt-1.5 inline-flex h-8 items-center rounded-full bg-card px-3 text-xs font-semibold text-primary">
              {t("phoneCheck")}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
