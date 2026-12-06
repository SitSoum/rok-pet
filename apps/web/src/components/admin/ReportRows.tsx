import type { getReportQueue } from "@rokpet/core/admin/admin.service";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PostCell } from "./PostCell";
import { StatePill } from "./StatePill";
import { REASON_LABEL, when } from "./format";

type Row = Awaited<ReturnType<typeof getReportQueue>>[number];

// One row per reported post: the most reported first
export function ReportRows({ rows, empty }: { rows: Row[]; empty: string }) {
  if (rows.length === 0) return <p className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">{empty}</p>;
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Post</TableHead>
            <TableHead>Reports</TableHead>
            <TableHead>Reasons</TableHead>
            <TableHead>Newest</TableHead>
            <TableHead>State</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.post.id}>
              <TableCell className="max-w-80">
                <PostCell post={r.post} />
              </TableCell>
              <TableCell className="font-semibold">{r.reports}</TableCell>
              <TableCell>{r.reasons.map((x) => REASON_LABEL[x] ?? x).join(", ")}</TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">{when(r.latestAt)}</TableCell>
              <TableCell>
                <StatePill status={r.post.status} hidden={r.post.hidden} unchecked={r.post.unchecked} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
