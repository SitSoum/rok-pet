import Link from "next/link";
import { cn } from "@/lib/utils";

// =========================
// LINK TABS
// =========================
// Underlined tabs that change the URL (All / Lost / Found, Nearby / Newest, Open / Closed)
export function LinkTabs({ tabs, className }: { tabs: { href: string; label: string; active: boolean }[]; className?: string }) {
  return (
    <nav className={cn("flex gap-6 border-b bg-card px-4", className)}>
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          replace
          scroll={false}
          aria-current={tab.active ? "page" : undefined}
          className={cn("-mb-px flex h-11 items-center border-b-2 text-sm", tab.active ? "border-primary font-semibold text-primary" : "border-transparent text-muted-foreground")}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
