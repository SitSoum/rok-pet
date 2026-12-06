import { ShieldCheck } from "@phosphor-icons/react/ssr";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

// =========================
// NOTE
// =========================
// The cream tip box from the mockups. One per screen at most.
export function Note({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-lg bg-note px-3.5 py-3 text-sm leading-relaxed", className)}>{children}</div>;
}

// "Never pay a reward before you see your pet." Shown wherever money could come up.
// A finder (forFinder) only gets "meet in a public place": they are not the one paying.
export function SafetyNote({ className, withMeet = false, forFinder = false }: { className?: string; withMeet?: boolean; forFinder?: boolean }) {
  const t = useTranslations("safety");
  return (
    <p className={cn("flex items-start gap-2 text-sm text-secondary-foreground", className)}>
      <ShieldCheck className="mt-0.5 size-4 shrink-0" />
      <span>
        {(withMeet || forFinder) && t("meetPublic")}
        {!forFinder && `${withMeet ? " " : ""}${t("neverPay")}`}
      </span>
    </p>
  );
}
