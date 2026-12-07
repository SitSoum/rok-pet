"use client";

import { Bank, ClipboardText, Flag, PawPrint, Scroll, ShieldWarning, SquaresFour, Users } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

// =========================
// ADMIN NAV
// =========================
// The dark sidebar's links. Counts show what waits for staff.
export function AdminNav({ openReports, unchecked }: { openReports: number; unchecked: number }) {
  const path = usePathname();
  const params = useSearchParams();
  const items = [
    { href: "/admin", label: "Overview", icon: SquaresFour, active: path === "/admin" },
    { href: "/admin/reports", label: "Reports", icon: Flag, active: path.startsWith("/admin/reports"), count: openReports },
    { href: "/admin/posts?state=unchecked", label: "Not checked", icon: ShieldWarning, active: path === "/admin/posts" && params.get("state") === "unchecked", count: unchecked },
    { href: "/admin/posts", label: "Posts", icon: PawPrint, active: path.startsWith("/admin/posts") && params.get("state") !== "unchecked" },
    { href: "/admin/users", label: "Users", icon: Users, active: path.startsWith("/admin/users") },
    { href: "/admin/claims", label: "Claims", icon: ClipboardText, active: path.startsWith("/admin/claims") },
    { href: "/admin/landmarks", label: "Landmarks", icon: Bank, active: path.startsWith("/admin/landmarks") },
    { href: "/admin/log", label: "Audit log", icon: Scroll, active: path.startsWith("/admin/log") },
  ];

  return (
    <nav className="flex-1 space-y-0.5 px-2">
      {items.map(({ href, label, icon: Icon, active, count }) => (
        <Link
          key={href}
          href={href}
          aria-current={active ? "page" : undefined}
          title={label}
          className={cn(
            "relative flex h-10 items-center justify-center gap-3 rounded-md px-3 text-sm xl:justify-start",
            active ? "bg-white/10 font-semibold text-white" : "text-neutral-400 hover:bg-white/5 hover:text-white",
          )}
        >
          <Icon className="size-5 shrink-0 xl:size-4" />
          <span className="sr-only xl:not-sr-only xl:flex-1">{label}</span>
          {!!count && (
            <span className="absolute top-1 right-1 rounded-full bg-brand px-1.5 text-[10px] font-semibold text-white xl:static xl:px-2 xl:text-xs">
              {count}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
