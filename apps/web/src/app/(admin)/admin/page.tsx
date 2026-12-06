// (admin)/admin/page.tsx
import { getOverview } from "@rokpet/core/admin/admin.service";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { ReportRows } from "@/components/admin/ReportRows";
import { getViewer } from "@/lib/viewer";

// What needs staff now: counts, then the top of the reports queue
export default async function AdminOverviewPage() {
  const { counts, queue } = await getOverview(await getViewer());
  const stats = [
    { label: "Posts reported", value: counts.open_reports, href: "/admin/reports", urgent: counts.open_reports > 0 },
    { label: "Found reports not checked", value: counts.unchecked, href: "/admin/posts?state=unchecked" },
    { label: "Claims waiting", value: counts.waiting_claims, href: "/admin/claims?status=waiting" },
    { label: "Open posts", value: counts.live, href: "/admin/posts?state=live" },
    { label: "Hidden posts", value: counts.hidden, href: "/admin/posts?state=hidden" },
    { label: "Users", value: counts.users, href: "/admin/users", note: counts.banned ? `${counts.banned} banned` : undefined },
  ];

  return (
    <>
      <PageHeader title="Overview" />

      {/* COUNTS */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-lg border bg-card p-4 hover:border-primary">
            <span className={s.urgent ? "text-2xl font-semibold text-lost" : "text-2xl font-semibold"}>{s.value}</span>
            <span className="block text-sm text-muted-foreground">{s.label}</span>
            {s.note && <span className="block text-xs text-muted-foreground">{s.note}</span>}
          </Link>
        ))}
      </section>

      {/* QUEUE */}
      <section className="mt-8">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-semibold">Reports to check</h2>
          <Link href="/admin/reports" className="text-sm font-medium text-primary">
            Whole queue
          </Link>
        </div>
        <ReportRows rows={queue} empty="Nothing reported. Good." />
      </section>
    </>
  );
}
