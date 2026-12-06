import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

// =========================
// STEP PROGRESS
// =========================
// Three bars and "Step 2 of 3  About your pet"
export function StepProgress({ step, title }: { step: 1 | 2 | 3; title: string }) {
  const t = useTranslations("form");
  return (
    <div className="bg-card px-4 pb-3 pt-3">
      <div className="grid grid-cols-3 gap-1.5" aria-hidden>
        {[1, 2, 3].map((n) => (
          <span key={n} className={cn("h-1.5 rounded-full", n <= step ? "bg-brand" : "bg-muted")} />
        ))}
      </div>
      <p className="mt-2 text-sm">
        <span className="mr-2 text-secondary-foreground">{t("step", { n: step })}</span>
        <span className="font-semibold">{title}</span>
      </p>
    </div>
  );
}
