import { cn } from "@/lib/utils";
import { BottomTabs } from "./BottomTabs";
import { SideAside } from "./SideAside";
import { SideNav } from "./SideNav";

// =========================
// PAGE SHELL
// =========================
// Phones (NFR-1): one column, 448 px wide at most, bottom tabs when withTabs.
// Tablets and desktops: the places move to a side bar on the left and the page sits in a column
// of fixed width next to it, so nothing stretches across a wide screen:
//   feed    lists and home: 672-768 px; from 1280 px a right panel fills the free space
//   form    forms and short screens: 576 px
//   detail  one post: 672 px, two columns (photo | details) from 1024 px
//   full    the map: all the space beside the side bar
export type PageWidth = "feed" | "form" | "detail" | "full";

const WIDTH: Record<PageWidth, string> = {
  feed: "md:max-w-2xl lg:max-w-3xl md:pt-6",
  form: "md:max-w-xl md:pt-6",
  detail: "md:max-w-2xl lg:max-w-5xl md:pt-6",
  full: "md:max-w-none",
};

export function MobilePage({
  children,
  withTabs = false,
  width = "form",
  className,
}: {
  children: React.ReactNode;
  withTabs?: boolean;
  width?: PageWidth;
  className?: string;
}) {
  return (
    <div className="md:flex md:min-h-dvh">
      {/* LEFT: places (tablet and up) */}
      <SideNav />

      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background shadow-sm md:max-w-none md:flex-1 md:shadow-none">
        <div className={cn("flex flex-1 justify-center gap-8", width !== "full" && "md:px-6")}>
          {/* CENTRE: the page */}
          <main className={cn("flex w-full min-w-0 flex-1 flex-col", WIDTH[width], withTabs && "pb-20", "md:pb-10", width === "full" && "md:pb-0", className)}>
            {children}
          </main>

          {/* RIGHT: quick actions and safety (wide screens, lists only) */}
          {width === "feed" && <SideAside />}
        </div>
      </div>

      {/* BOTTOM: places (phones) */}
      {withTabs && <BottomTabs className="md:hidden" />}
    </div>
  );
}
