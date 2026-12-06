// (public)/post/page.tsx
import { HandHeart, Megaphone } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { MobilePage } from "@/components/layout/MobilePage";
import { TopBar } from "@/components/layout/TopBar";

// The + tab: lost or found
export default async function PostChoicePage() {
  const t = await getTranslations();
  const choices = [
    { href: "/post/lost", icon: Megaphone, title: t("form.lostTitle"), text: t("form.goodPhotos") },
    { href: "/post/found", icon: HandHeart, title: t("form.foundTitle"), text: t("form.guestEmailHelp") },
  ];

  return (
    <MobilePage withTabs>
      {/* HEADER */}
      <TopBar title={t("nav.post")} backHref="/" />

      {/* CHOICES */}
      <ul className="space-y-3 p-4">
        {choices.map(({ href, icon: Icon, title, text }) => (
          <li key={href}>
            <Link href={href} className="flex items-center gap-4 rounded-xl bg-card p-4 shadow-xs hover:ring-2 hover:ring-primary">
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
                <Icon className="size-7" />
              </span>
              <span>
                <span className="block font-semibold">{title}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </MobilePage>
  );
}
