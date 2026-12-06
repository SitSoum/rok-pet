"use client";

import { Bell, House, MapTrifold, PawPrint, Plus, User } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { LanguageSwitch } from "./LanguageSwitch";

// =========================
// SIDE NAV (TABLET AND DESKTOP)
// =========================
// On a phone the places sit in the bottom tabs. From a tablet up they move to the left side:
//   - iPad portrait (768 px+): a narrow rail, icon over a short label
//   - iPad landscape and laptops (1024 px+): a wider bar, icon beside the label
// The Post button and the language stay at hand in both.
export function SideNav() {
  const t = useTranslations();
  const path = usePathname();
  const { data } = useQuery({
    queryKey: ["alerts", "count"],
    queryFn: () => api<{ count: number }>("/api/matches/count"),
    staleTime: 60_000,
    retry: false,
  });
  const badge = data?.count ?? 0;

  const links = [
    { href: "/", label: t("nav.home"), icon: House, active: path === "/" || path.startsWith("/search") },
    { href: "/map", label: t("nav.map"), icon: MapTrifold, active: path.startsWith("/map") },
    { href: "/alerts", label: t("nav.alerts"), icon: Bell, active: path.startsWith("/alerts"), badge },
    { href: "/me", label: t("nav.me"), icon: User, active: path.startsWith("/me") || path.startsWith("/saved") },
  ];

  return (
    <aside className="sticky top-0 z-30 hidden h-dvh w-20 shrink-0 flex-col border-r bg-card px-2 py-4 md:flex lg:w-60 lg:px-3 print:hidden">
      {/* NAME */}
      <Link href="/" className="mb-6 flex flex-col items-center gap-1 text-primary lg:flex-row lg:gap-2 lg:px-3">
        <PawPrint weight="fill" className="size-8" />
        <span className="text-xs font-bold lg:text-xl">{t("common.appName")}</span>
      </Link>

      {/* PLACES */}
      <nav className="flex flex-col gap-1">
        {links.map(({ href, label, icon: Icon, active, badge = 0 }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-xs transition-colors lg:flex-row lg:gap-3 lg:px-3 lg:text-base",
              active ? "bg-secondary font-semibold text-secondary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <span className="relative">
              <Icon weight={active ? "fill" : "regular"} className="size-6" />
              {badge > 0 && (
                <span className="absolute -right-2.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-lost px-1 text-[11px] font-bold text-white">
                  {badge > 9 ? "9+" : badge}
                </span>
              )}
            </span>
            {label}
          </Link>
        ))}
      </nav>

      {/* POST */}
      <Link
        href="/post"
        aria-label={t("nav.post")}
        className="mx-auto mt-4 grid size-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 lg:mx-0 lg:flex lg:h-11 lg:w-full lg:gap-2"
      >
        <Plus weight="bold" className="size-6 lg:size-5" />
        <span className="hidden font-semibold lg:inline">{t("nav.post")}</span>
      </Link>

      {/* LANGUAGE */}
      <LanguageSwitch className="mt-auto h-auto flex-col self-center bg-muted lg:h-9 lg:flex-row" />
    </aside>
  );
}
