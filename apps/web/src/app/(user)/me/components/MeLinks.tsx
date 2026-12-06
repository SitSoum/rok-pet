import { CaretRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { SignOutButton } from "./SignOutButton";

// The list under the header: posts, saved searches, alerts, language, sign out
export async function MeLinks({ openPosts, staff }: { openPosts: number; staff: boolean }) {
  const t = await getTranslations("me");
  const rows = [
    { href: "/me/posts", label: t("myPosts"), value: t("openCount", { count: openPosts }) },
    { href: "/saved", label: t("savedSearches"), value: "" },
    { href: "/alerts", label: t("alerts"), value: t("alertsByEmail") },
    ...(staff ? [{ href: "/admin", label: t("staffPanel"), value: "" }] : []),
  ];

  return (
    <section className="mt-3 bg-card">
      <ul className="divide-y">
        {rows.map((r) => (
          <li key={r.href}>
            <Link href={r.href} className="flex min-h-14 items-center justify-between px-4 text-sm">
              {r.label}
              <span className="flex items-center gap-1 text-secondary-foreground">
                {r.value}
                <CaretRight className="size-4 text-muted-foreground" />
              </span>
            </Link>
          </li>
        ))}

        {/* LANGUAGE */}
        <li className="flex min-h-14 items-center justify-between px-4 text-sm">
          {t("language")}
          <LanguageSwitch className="border" />
        </li>
      </ul>

      {/* SIGN OUT */}
      <div className="mt-3 border-t px-4">
        <SignOutButton />
      </div>
    </section>
  );
}
