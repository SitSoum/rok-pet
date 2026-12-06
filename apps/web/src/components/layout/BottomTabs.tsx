"use client";

import { Bell, House, MapTrifold, Plus, User } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

// =========================
// BOTTOM TABS
// =========================
// Home, Map, the big + (post), Alerts with its count of new matches, Me.
export function BottomTabs({ className }: { className?: string }) {
  const t = useTranslations("nav");
  const path = usePathname();
  const { data } = useQuery({
    queryKey: ["alerts", "count"],
    queryFn: () => api<{ count: number }>("/api/matches/count"),
    staleTime: 60_000,
    retry: false,
  });

  const tabs = [
    { href: "/", label: t("home"), icon: House, active: path === "/" || path.startsWith("/search") },
    { href: "/map", label: t("map"), icon: MapTrifold, active: path.startsWith("/map") },
    { href: "/alerts", label: t("alerts"), icon: Bell, active: path.startsWith("/alerts"), badge: data?.count ?? 0 },
    { href: "/me", label: t("me"), icon: User, active: path.startsWith("/me") },
  ];

  return (
    <nav className={cn("fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-md border-t bg-card pb-[env(safe-area-inset-bottom)]", className)}>
      <ul className="grid grid-cols-5 items-end">
        {tabs.slice(0, 2).map((tab) => (
          <Tab key={tab.href} {...tab} />
        ))}

        {/* POST */}
        <li className="flex justify-center">
          <Link
            href="/post"
            aria-label={t("post")}
            className="-mt-5 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-md ring-4 ring-card"
          >
            <Plus className="size-7" />
          </Link>
        </li>

        {tabs.slice(2).map((tab) => (
          <Tab key={tab.href} {...tab} />
        ))}
      </ul>
    </nav>
  );
}

function Tab({ href, label, icon: Icon, active, badge = 0 }: { href: string; label: string; icon: typeof House; active: boolean; badge?: number }) {
  return (
    <li>
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn("flex h-16 flex-col transition-colors active:opacity-70 items-center justify-center gap-0.5 text-xs", active ? "font-semibold text-primary" : "text-muted-foreground")}
      >
        <span className="relative">
          {/* the open tab's icon fills in */}
          <Icon weight={active ? "fill" : "regular"} className={cn("size-6 transition-transform duration-200 motion-reduce:transition-none", active && "motion-safe:scale-110")} />
          {badge > 0 && (
            <span className="absolute -right-2.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-lost px-1 text-[11px] font-bold text-white">
              {badge > 9 ? "9+" : badge}
            </span>
          )}
        </span>
        {label}
      </Link>
    </li>
  );
}
