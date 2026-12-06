// (admin)/admin/reports/page.tsx
import { getReportQueue } from "@rokpet/core/admin/admin.service";
import { FilterLinks } from "@/components/admin/FilterLinks";
import { PageHeader } from "@/components/admin/PageHeader";
import { ReportRows } from "@/components/admin/ReportRows";
import { getViewer } from "@/lib/viewer";

// Reports queue (FR-22): open first; dismissed and acted for looking back
export default async function ReportsPage({ searchParams }: PageProps<"/admin/reports">) {
  const { status: raw } = await searchParams;
  const status = raw === "dismissed" || raw === "acted" ? raw : "open";
  const rows = await getReportQueue(await getViewer(), status);

  return (
    <>
      <PageHeader title="Reports" subtitle="Open a post to hide it, or dismiss its reports." />
      <FilterLinks
        items={[
          { href: "/admin/reports", label: "Open", active: status === "open" },
          { href: "/admin/reports?status=acted", label: "Acted on", active: status === "acted" },
          { href: "/admin/reports?status=dismissed", label: "Dismissed", active: status === "dismissed" },
        ]}
      />
      <ReportRows rows={rows} empty={status === "open" ? "Nothing reported. Good." : "None."} />
    </>
  );
}
