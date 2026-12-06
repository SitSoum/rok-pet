"use client";

import { ClipboardList, Flag, Landmark, LayoutDashboard, PawPrint, ScrollText, ShieldQuestion, Users } from "lucide-react";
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
    { href: "/admin", label: "Overview", icon: LayoutDashboard, active: path === "/admin" },
    { href: "/admin/reports", label: "Reports", icon: Flag, active: path.startsWith("/admin/reports"), count: openReports },
    { href: "/admin/posts?state=unchecked", label: "Not checked", icon: ShieldQuestion, active: path === "/admin/posts" && params.get("state") === "unchecked", count: unchecked },
    { href: "/admin/posts", label: "Posts", icon: PawPrint, active: path.startsWith("/admin/posts") && params.get("state") !== "unchecked" },
    { href: "/admin/users", label: "Users", icon: Users, active: path.startsWith("/admin/users") },
    { href: "/admin/claims", label: "Claims", icon: ClipboardList, active: path.startsWith("/admin/claims") },
    { href: "/admin/landmarks", label: "Landmarks", icon: Landmark, active: path.startsWith("/admin/landmarks") },
    { href: "/admin/log", label: "Audit log", icon: ScrollText, active: path.startsWith("/admin/log") },
  ];

  return (
    <nav className="flex-1 space-y-0.5 px-2">
      {items.map(({ href, label, icon: Icon, active, count }) => (
        <Link
          key={href}
          href={href}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex h-10 items-center gap-3 rounded-md px-3 text-sm",
            active ? "bg-white/10 font-semibold text-white" : "text-neutral-400 hover:bg-white/5 hover:text-white",
          )}
        >
          <Icon className="size-4" />
          <span className="flex-1">{label}</span>
          {!!count && <span className="rounded-full bg-brand px-2 text-xs font-semibold text-white">{count}</span>}
        </Link>
      ))}
    </nav>
  );
}
