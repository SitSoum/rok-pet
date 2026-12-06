import { useTranslations } from "next-intl";
import { MobilePage, type PageWidth } from "@/components/layout/MobilePage";
import { cn } from "@/lib/utils";

// =========================
// SKELETONS
// =========================
// Grey shapes in the place of what is loading, so the page keeps its layout and people see that
// something is on its way. A soft shimmer runs across them; it stays still when motion is off.
// Screen readers hear "Loading" once.

export function Bone({ className }: { className?: string }) {
  return <div aria-hidden className={cn("skeleton rounded-md", className)} />;
}

function Loading({ children, className }: { children: React.ReactNode; className?: string }) {
  const t = useTranslations("common");
  return (
    <div role="status" aria-busy className={className}>
      <span className="sr-only">{t("loading")}</span>
      {children}
    </div>
  );
}

// =========================
// PIECES
// =========================
export function PetCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl bg-card shadow-xs">
      <Bone className="aspect-square rounded-none" />
      <div className="space-y-2 p-2.5">
        <Bone className="h-4 w-3/4" />
        <Bone className="h-3 w-1/2" />
        <Bone className="h-3 w-2/3" />
      </div>
    </div>
  );
}

export function PetGridSkeleton({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <ul aria-hidden className={cn("grid grid-cols-2 gap-2.5 @xl:grid-cols-3 @3xl:grid-cols-4 @5xl:grid-cols-5 @xl:gap-4", className)}>
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <PetCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

// The orange bar at the top of most pages: back button and title
function TopBarSkeleton() {
  return (
    <div className="flex h-14 items-center gap-3 bg-primary px-3 md:mb-2 md:h-10 md:bg-transparent md:px-0">
      <Bone className="size-6 rounded-full bg-white/30 md:bg-muted" />
      <Bone className="h-5 w-40 bg-white/30 md:h-7 md:w-56 md:bg-muted" />
    </div>
  );
}

function RowSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-card p-3 shadow-xs">
      <Bone className="size-16 shrink-0 rounded-lg" />
      <div className="flex-1 space-y-2">
        <Bone className="h-4 w-2/3" />
        <Bone className="h-3 w-1/2" />
        <Bone className="h-3 w-1/3" />
      </div>
    </div>
  );
}

// =========================
// WHOLE PAGES
// =========================

// Home: the header with search, the four quick actions, then cards
export function HomeSkeleton() {
  return (
    <MobilePage withTabs width="feed">
      <Loading>
        <div className="space-y-3 bg-primary px-4 pb-4 pt-4 md:rounded-2xl md:px-8 md:py-8">
          <Bone className="h-6 w-24 bg-white/30" />
          <Bone className="h-11 w-full rounded-full bg-white/90" />
        </div>
        <div className="grid grid-cols-4 gap-2 bg-card px-4 py-3 md:mt-3 md:rounded-xl xl:hidden">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <Bone className="size-11 rounded-full" />
              <Bone className="h-3 w-12" />
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-4 bg-card px-4 py-3 md:mt-6 md:rounded-xl">
          <Bone className="h-5 w-16" />
          <Bone className="h-5 w-16" />
        </div>
        <div className="@container">
          <PetGridSkeleton count={8} className="px-3 py-3 md:px-0" />
        </div>
      </Loading>
    </MobilePage>
  );
}

// Search: the header, a row of filter chips, then cards
export function SearchSkeleton() {
  return (
    <MobilePage withTabs width="feed">
      <Loading>
        <TopBarSkeleton />
        <div className="flex gap-2 overflow-hidden bg-card px-3 py-2.5 md:rounded-xl">
          {Array.from({ length: 5 }, (_, i) => (
            <Bone key={i} className="h-9 w-20 shrink-0 rounded-full" />
          ))}
        </div>
        <div className="@container">
          <PetGridSkeleton count={8} className="px-3 py-3 md:px-0" />
        </div>
      </Loading>
    </MobilePage>
  );
}

// One post: the big photo, the title and badges, then the place and the map
export function PostSkeleton() {
  return (
    <MobilePage width="detail">
      <Loading className="lg:grid lg:grid-cols-2 lg:gap-8">
        <Bone className="aspect-square w-full rounded-none md:rounded-2xl" />
        <div>
          <div className="space-y-3 bg-card p-4 md:mt-4 md:rounded-t-2xl lg:mt-0">
            <Bone className="h-6 w-1/2" />
            <Bone className="h-4 w-1/3" />
            <div className="flex gap-2">
              <Bone className="h-6 w-14 rounded-full" />
              <Bone className="h-6 w-14 rounded-full" />
            </div>
          </div>
          <div className="mt-3 space-y-3 bg-card p-4 md:rounded-b-2xl">
            <Bone className="h-4 w-1/3" />
            <Bone className="h-44 w-full rounded-xl" />
          </div>
        </div>
      </Loading>
    </MobilePage>
  );
}

// The map: a grey map with the filter chips over it
export function MapSkeleton() {
  return (
    <MobilePage withTabs width="full">
      <Loading className="relative flex-1 md:min-h-dvh">
        <Bone className="absolute inset-0 rounded-none" />
        <div className="relative flex gap-2 p-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Bone key={i} className="h-9 w-16 rounded-full bg-white" />
          ))}
        </div>
      </Loading>
    </MobilePage>
  );
}

// Lists and simple pages: the top bar and a few rows
export function PageSkeleton({ rows = 4, withTabs = true, width = withTabs ? "feed" : "form" }: { rows?: number; withTabs?: boolean; width?: PageWidth }) {
  return (
    <MobilePage withTabs={withTabs} width={width}>
      <Loading>
        <TopBarSkeleton />
        <div className="space-y-2.5 p-3 md:px-0">
          {Array.from({ length: rows }, (_, i) => (
            <RowSkeleton key={i} />
          ))}
        </div>
      </Loading>
    </MobilePage>
  );
}

// Staff pages: the title, then a table
export function AdminSkeleton() {
  return (
    <Loading>
      <div className="mb-5 space-y-2">
        <Bone className="h-7 w-48" />
        <Bone className="h-4 w-72" />
      </div>
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="flex gap-6 border-b px-4 py-3">
          {Array.from({ length: 5 }, (_, i) => (
            <Bone key={i} className="h-4 w-24" />
          ))}
        </div>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex items-center gap-6 border-b px-4 py-3.5 last:border-0">
            <Bone className="size-10 rounded-md" />
            <Bone className="h-4 w-40" />
            <Bone className="h-4 w-24" />
            <Bone className="h-4 w-20" />
            <Bone className="ml-auto h-8 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </Loading>
  );
}
