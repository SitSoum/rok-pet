import { PawPrint } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";

// =========================
// EMPTY STATE
// =========================
// Says why it is empty and what to do next (buttons go in children).
export function EmptyState({ title, text, icon, className, children }: { title: string; text?: string; icon?: React.ReactNode; className?: string; children?: React.ReactNode }) {
  return (
    <section className={cn("flex flex-col items-center px-6 py-12 text-center", className)}>
      <div className="mb-4 grid size-16 place-items-center rounded-full bg-secondary text-secondary-foreground">{icon ?? <PawPrint className="size-8" />}</div>
      <h2 className="font-semibold">{title}</h2>
      {text && <p className="mt-1 max-w-72 text-sm text-muted-foreground">{text}</p>}
      {children && <div className="mt-6 w-full space-y-2.5">{children}</div>}
    </section>
  );
}
