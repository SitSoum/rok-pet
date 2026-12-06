import { Check, Clock, DotsThree, X } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";

// =========================
// STATE SCREEN
// =========================
// Big round sign, a title, kind words and the next steps: claim states, report sent, done.
const tones = {
  done: { ring: "bg-found text-white", icon: Check },
  waiting: { ring: "bg-note text-secondary-foreground", icon: DotsThree },
  no: { ring: "bg-red-50 text-lost", icon: X },
  late: { ring: "bg-note text-secondary-foreground", icon: Clock },
} as const;

export function StateScreen({
  tone,
  title,
  text,
  className,
  children,
}: {
  tone: keyof typeof tones;
  title: string;
  text?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const { ring, icon: Icon } = tones[tone];
  return (
    <section className={cn("flex flex-col items-center px-6 pt-10 text-center", className)}>
      <div className={cn("grid size-20 place-items-center rounded-full", ring)}>
        <Icon className="size-9" weight="bold" />
      </div>
      <h2 className="mt-5 text-lg font-semibold">{title}</h2>
      {text && <p className="mt-1.5 max-w-80 text-sm text-muted-foreground">{text}</p>}
      {children && <div className="mt-8 w-full">{children}</div>}
    </section>
  );
}
