// (admin)/admin/log/page.tsx
import { getAuditLog } from "@rokpet/core/admin/admin.service";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { Pager } from "@/components/admin/Pager";
import { ACTION_LABEL, when } from "@/components/admin/format";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getViewer } from "@/lib/viewer";

const targetHref = (type: string, id: string) => (type === "post" ? `/admin/posts/${id}` : type === "user" ? `/admin/users/${id}` : "/admin/landmarks");

// Every staff action: who, what, when and why (FR-25). Read only.
export default async function AuditLogPage({ searchParams }: PageProps<"/admin/log">) {
  const page = Math.max(1, Math.min(500, Number((await searchParams).page) || 1));
  const { rows, hasMore } = await getAuditLog(await getViewer(), page);

  return (
    <>
      <PageHeader title="Audit log" subtitle="Every hide, restore, ban, phone reveal and landmark edit. It can't be edited." />
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>When</TableHead>
              <TableHead>Staff</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>On</TableHead>
              <TableHead>Reason</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                  Nothing yet.
                </TableCell>
              </TableRow>
            )}
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="whitespace-nowrap text-muted-foreground">{when(r.createdAt)}</TableCell>
                <TableCell>{r.staffName}</TableCell>
                <TableCell className="font-medium">{ACTION_LABEL[r.action] ?? r.action}</TableCell>
                <TableCell>
                  <Link href={targetHref(r.targetType, r.targetId)} className="text-primary hover:underline">
                    {r.targetType} {r.targetId.slice(0, 8)}
                  </Link>
                </TableCell>
                <TableCell className="max-w-96 whitespace-normal text-muted-foreground">{r.reason}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Pager base="/admin/log" params={{}} page={page} hasMore={hasMore} />
    </>
  );
}
