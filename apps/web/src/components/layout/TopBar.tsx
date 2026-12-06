import { CaretLeft } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";

// =========================
// TOP BAR
// =========================
// The orange bar on every inner screen: back arrow, title, optional subtitle and right side.
// On a tablet or desktop the side bar is there, so it becomes a plain title above the page.
export async function TopBar({
  title,
  subtitle,
  backHref,
  right,
  className,
  children,
}: {
  title: string;
  subtitle?: string;
  backHref?: string;
  right?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}) {
  const t = await getTranslations("common");

  return (
    <header className={cn("sticky top-0 z-20 bg-primary px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-primary-foreground md:static md:bg-transparent md:px-0 md:pb-4 md:pt-0 md:text-foreground", className)}>
      <div className="flex min-h-11 items-center gap-1">
        {/* BACK */}
        {backHref && (
          <Link href={backHref} aria-label={t("back")} className="-ml-1 grid size-11 place-items-center rounded-full hover:bg-white/10 md:hover:bg-muted">
            <CaretLeft className="size-6" />
          </Link>
        )}

        {/* TITLE */}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold md:text-2xl md:font-bold">{title}</h1>
          {subtitle && <p className="truncate text-sm text-white/90 md:text-muted-foreground">{subtitle}</p>}
        </div>

        {/* RIGHT */}
        {right}
      </div>
      {children}
    </header>
  );
}
