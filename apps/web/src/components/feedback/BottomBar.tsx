import { cn } from "@/lib/utils";

// =========================
// BOTTOM BAR
// =========================
// Main buttons stay under the thumb at the bottom of forms and state screens.
// On a tablet or desktop they follow the content instead of sitting at the bottom of the screen.
export function BottomBar({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("sticky bottom-0 z-10 mt-auto space-y-2.5 bg-background/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:mt-8 md:bg-transparent md:px-0 md:backdrop-blur-none", className)}>
      {children}
    </div>
  );
}
