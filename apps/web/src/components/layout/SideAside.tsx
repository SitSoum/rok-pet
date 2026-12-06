import { Camera, HandHeart, MapPinArea, Megaphone, ShieldCheck } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

// =========================
// RIGHT PANEL (WIDE SCREENS)
// =========================
// From 1280 px the space beside the list holds the four quick actions and the two safety rules,
// so the list itself never has to stretch.
export async function SideAside() {
  const t = await getTranslations();
  const actions = [
    { href: "/post/lost", label: t("home.quickLost"), icon: Megaphone },
    { href: "/post/found", label: t("home.quickFound"), icon: HandHeart },
    { href: "/map", label: t("home.quickMap"), icon: MapPinArea },
    { href: "/search/photo", label: t("home.photoSearch"), icon: Camera },
  ];

  return (
    <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 space-y-8 overflow-y-auto py-8 xl:block print:hidden">
      {/* QUICK ACTIONS */}
      <section>
        <h2 className="mb-2 px-3 text-sm font-semibold text-muted-foreground">{t("aside.quickTitle")}</h2>
        <ul>
          {actions.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-muted">
                <span className="grid size-10 place-items-center rounded-full bg-secondary text-secondary-foreground">
                  <Icon className="size-5" />
                </span>
                <span className="font-medium">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* SAFETY */}
      <section className="px-3">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <ShieldCheck className="size-5 text-found" />
          {t("aside.safetyTitle")}
        </h2>
        <ul className="space-y-2 text-sm">
          <li>{t("safety.neverPay")}</li>
          <li>{t("safety.meetPublic")}</li>
        </ul>
      </section>
    </aside>
  );
}
