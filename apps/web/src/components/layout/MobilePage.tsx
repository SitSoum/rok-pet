import { cn } from "@/lib/utils";
import { BottomTabs } from "./BottomTabs";

// =========================
// MOBILE PAGE
// =========================
// Phone-first column (NFR-1): 448 px wide at most, centred on bigger screens.
// withTabs adds the bottom tab bar and the space under the content for it.
export function MobilePage({
  children,
  withTabs = false,
  className,
}: {
  children: React.ReactNode;
  withTabs?: boolean;
  className?: string;
}) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background shadow-sm">
      <main className={cn("flex flex-1 flex-col", withTabs && "pb-20", className)}>{children}</main>
      {withTabs && <BottomTabs />}
    </div>
  );
}
