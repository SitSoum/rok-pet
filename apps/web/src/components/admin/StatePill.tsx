import { cn } from "@/lib/utils";

// One word for where a post stands. Hidden wins over everything else.
export function StatePill({ status, hidden, unchecked }: { status: string; hidden?: boolean; unchecked?: boolean }) {
  const [label, tone] = hidden
    ? ["Hidden", "bg-neutral-800 text-white"]
    : unchecked
      ? ["Not checked", "bg-note text-secondary-foreground"]
      : status === "live"
        ? ["Live", "bg-green-50 text-found"]
        : status === "matched"
          ? ["Matched", "bg-orange-50 text-primary"]
          : status === "home"
            ? ["Home", "bg-green-50 text-found"]
            : ["Closed", "bg-muted text-muted-foreground"];
  return <span className={cn("inline-flex rounded-full px-2 py-0.5 text-xs font-medium", tone)}>{label}</span>;
}
