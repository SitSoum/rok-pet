// (admin)/admin/claims/page.tsx
import { getAdminClaims } from "@rokpet/core/admin/admin.service";
import Link from "next/link";
import { FilterLinks } from "@/components/admin/FilterLinks";
import { PageHeader } from "@/components/admin/PageHeader";
import { PostCell } from "@/components/admin/PostCell";
import { when } from "@/components/admin/format";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getViewer } from "@/lib/viewer";

const LABEL: Record<string, string> = { waiting: "Waiting", yes: "Finder said yes", no: "Finder said no", expired: "No answer in time" };

// Claims and where they stand. The owner's answer is not shown: it may repeat the secret mark.
export default async function AdminClaimsPage({ searchParams }: PageProps<"/admin/claims">) {
  const { status: raw } = await searchParams;
  const status = raw === "waiting" || raw === "yes" || raw === "no" || raw === "expired" ? raw : undefined;
  const claims = await getAdminClaims(await getViewer(), status);

  return (
    <>
      <PageHeader title="Claims" subtitle="Owners saying a found pet is theirs. Answers stay private." />
      <FilterLinks
        items={[undefined, "waiting", "yes", "no", "expired"].map((s) => ({
          href: s ? `/admin/claims?status=${s}` : "/admin/claims",
          label: s ? LABEL[s]! : "All",
          active: status === s,
        }))}
      />
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Lost post</TableHead>
              <TableHead>Found report</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Finder</TableHead>
              <TableHead>Sent</TableHead>
              <TableHead>State</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {claims.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  No claims.
                </TableCell>
              </TableRow>
            )}
            {claims.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="max-w-64">{c.lost && <PostCell post={c.lost} />}</TableCell>
                <TableCell className="max-w-64">{c.found && <PostCell post={c.found} />}</TableCell>
                <TableCell>
                  <Link href={`/admin/users/${c.owner.id}`} className="hover:underline">
                    {c.owner.name}
                  </Link>
                </TableCell>
                <TableCell>
                  {c.finder ? (
                    <Link href={`/admin/users/${c.finder.id}`} className="hover:underline">
                      {c.finder.name}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">Guest</span>
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{when(c.createdAt)}</TableCell>
                <TableCell>
                  <span className={c.status === "yes" ? "text-found" : c.status === "waiting" ? "font-medium" : "text-muted-foreground"}>{LABEL[c.status] ?? c.status}</span>
                  {c.status === "waiting" && <span className="block text-xs text-muted-foreground">Ends {when(c.expiresAt)}</span>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
