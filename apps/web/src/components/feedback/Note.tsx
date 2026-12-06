import { ShieldCheck } from "lucide-react";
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
export function SafetyNote({ className, withMeet = false }: { className?: string; withMeet?: boolean }) {
  const t = useTranslations("safety");
  return (
    <p className={cn("flex items-start gap-2 text-sm text-secondary-foreground", className)}>
      <ShieldCheck className="mt-0.5 size-4 shrink-0" />
      <span>
        {withMeet && `${t("meetPublic")} `}
        {t("neverPay")}
      </span>
    </p>
  );
}
