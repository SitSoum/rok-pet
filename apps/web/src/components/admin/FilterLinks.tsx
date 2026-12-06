import Link from "next/link";
import { cn } from "@/lib/utils";

// A row of filter links (Open / Dismissed / Acted, post states, claim states)
export function FilterLinks({ items }: { items: { href: string; label: string; active: boolean }[] }) {
  return (
    <nav className="mb-4 flex flex-wrap gap-1.5">
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={i.active ? "page" : undefined}
          className={cn("rounded-full px-3 py-1 text-sm", i.active ? "bg-neutral-900 text-white" : "bg-card text-muted-foreground hover:text-foreground")}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
