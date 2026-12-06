import { Camera, HandHeart, MapPinArea, Megaphone } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

// Four big shortcuts under the search box
export async function QuickActions() {
  const t = await getTranslations("home");
  const items = [
    { href: "/post/lost", label: t("quickLost"), icon: Megaphone },
    { href: "/post/found", label: t("quickFound"), icon: HandHeart },
    { href: "/map", label: t("quickMap"), icon: MapPinArea },
    { href: "/search/photo", label: t("photoSearch"), icon: Camera },
  ];

  return (
    <nav className="mx-3 -mt-1 grid grid-cols-4 gap-1 rounded-b-xl bg-card px-1 py-3 shadow-xs">
      {items.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} className="flex flex-col items-center gap-1.5 rounded-lg py-1 text-center text-xs leading-tight hover:bg-secondary">
          <span className="grid size-11 place-items-center rounded-full bg-secondary text-secondary-foreground">
            <Icon className="size-5" />
          </span>
          {label}
        </Link>
      ))}
    </nav>
  );
}
