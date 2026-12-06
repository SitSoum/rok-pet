// (admin)/admin/layout.tsx
import { getOverview } from "@rokpet/core/admin/admin.service";
import { isStaff } from "@rokpet/core/shared/viewer";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { getViewer } from "@/lib/viewer";

export const metadata = { title: "Rok Pet staff" };

// Staff panel: desktop, dark sidebar, English only. The role is checked here and again in
// every service call (NFR-5). People who are not staff get a plain "not found".
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const viewer = await getViewer();
  if (!viewer) redirect("/sign-in?next=/admin");
  if (!isStaff(viewer)) notFound();
  const { counts } = await getOverview(viewer);

  return (
    <div className="flex min-h-dvh bg-muted/40">
      {/* SIDEBAR */}
      <aside className="sticky top-0 flex h-dvh w-60 shrink-0 flex-col bg-neutral-900 text-white">
        <Link href="/admin" className="px-5 py-5">
          <span className="block text-lg font-bold text-brand">Rok Pet</span>
          <span className="text-xs text-neutral-400">Staff panel</span>
        </Link>
        <Suspense>
          <AdminNav openReports={counts.open_reports} unchecked={counts.unchecked} />
        </Suspense>
        <div className="border-t border-white/10 px-5 py-4 text-xs text-neutral-400">
          <p className="truncate text-sm text-white">{viewer.name}</p>
          <p className="capitalize">{viewer.role}</p>
          <Link href="/" className="mt-2 inline-block text-neutral-300 hover:text-white">
            Back to the site
          </Link>
        </div>
      </aside>

      {/* PAGE */}
      <main className="min-w-0 flex-1 px-8 py-6">{children}</main>
    </div>
  );
}
