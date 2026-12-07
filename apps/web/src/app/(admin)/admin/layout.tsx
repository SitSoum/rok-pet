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
      <aside className="sticky top-0 flex h-dvh w-16 shrink-0 flex-col bg-neutral-900 text-white xl:w-60">
        <Link href="/admin" className="px-2 py-5 text-center xl:px-5 xl:text-left">
          <span className="block text-sm font-bold text-brand xl:text-lg">Rok Pet</span>
          <span className="hidden text-xs text-neutral-400 xl:inline">Staff panel</span>
        </Link>
        <Suspense>
          <AdminNav openReports={counts.open_reports} unchecked={counts.unchecked} />
        </Suspense>
        <div className="border-t border-white/10 px-2 py-4 text-center text-xs text-neutral-400 xl:px-5 xl:text-left">
          <p className="hidden truncate text-sm text-white xl:block">{viewer.name}</p>
          <p className="hidden capitalize xl:block">{viewer.role}</p>
          <Link href="/" className="inline-block text-neutral-300 hover:text-white xl:mt-2">
            <span className="xl:hidden">Site</span>
            <span className="hidden xl:inline">Back to the site</span>
          </Link>
        </div>
      </aside>

      {/* PAGE */}
      <main className="min-w-0 flex-1 px-4 py-6 xl:px-8">{children}</main>
    </div>
  );
}
