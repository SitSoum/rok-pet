import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

// =========================
// STEP PROGRESS
// =========================
// Three bars and "Step 2 of 3  About your pet". Each bar fills from the left as you move on,
// and empties again when you go back.
export function StepProgress({ step, title }: { step: 1 | 2 | 3; title: string }) {
  const t = useTranslations("form");
  return (
    <div className="bg-card px-4 pb-3 pt-3">
      <div className="grid grid-cols-3 gap-1.5" aria-hidden>
        {[1, 2, 3].map((n) => (
          <span key={n} className="h-1.5 overflow-hidden rounded-full bg-muted">
            <span className={cn("block h-full origin-left rounded-full bg-brand transition-transform duration-500 ease-out motion-reduce:transition-none", n <= step ? "scale-x-100" : "scale-x-0")} />
          </span>
        ))}
      </div>
      <p key={step} className="mt-2 text-sm motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300">
        <span className="mr-2 text-secondary-foreground">{t("step", { n: step })}</span>
        <span className="font-semibold">{title}</span>
      </p>
    </div>
  );
}
