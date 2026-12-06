import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

// =========================
// LOST / FOUND
// =========================
// Red pill for lost, green for found. White text on both passes WCAG AA.
export function KindBadge({ kind, className }: { kind: "lost" | "found"; className?: string }) {
  const t = useTranslations("pet");
  return (
    <span className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-xs font-bold tracking-wide text-white", kind === "lost" ? "bg-lost" : "bg-found", className)}>
      {t(kind)}
    </span>
  );
}

// =========================
// STATUS
// =========================
const statusStyle = {
  live: "bg-secondary text-secondary-foreground",
  matched: "bg-lost text-white",
  home: "bg-found text-white",
  closed: "bg-muted text-muted-foreground",
  hidden: "bg-foreground text-background",
} as const;

export function StatusBadge({ status }: { status: keyof typeof statusStyle }) {
  const t = useTranslations("pet.status");
  return <span className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold", statusStyle[status])}>{t(status)}</span>;
}

// Soft orange tag: "Dog", "Male", "Toul Kork"
export function Tag({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex h-7 items-center rounded-md bg-secondary px-2.5 text-sm text-secondary-foreground">{children}</span>;
}
