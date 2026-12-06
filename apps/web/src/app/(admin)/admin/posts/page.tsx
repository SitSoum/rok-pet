// (admin)/admin/posts/page.tsx
import { adminPostFilters } from "@rokpet/core/admin/admin.rules";
import { getAdminPosts } from "@rokpet/core/admin/admin.service";
import Link from "next/link";
import { FilterLinks } from "@/components/admin/FilterLinks";
import { PageHeader } from "@/components/admin/PageHeader";
import { Pager } from "@/components/admin/Pager";
import { PostCell } from "@/components/admin/PostCell";
import { StatePill } from "@/components/admin/StatePill";
import { when } from "@/components/admin/format";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getViewer } from "@/lib/viewer";

const STATES = [
  [undefined, "All"],
  ["live", "Live"],
  ["matched", "Matched"],
  ["unchecked", "Not checked"],
  ["hidden", "Hidden"],
  ["home", "Home"],
  ["closed", "Closed"],
] as const;

// Every post, newest first, with search and state filters. "Not checked" lists found reports
// whose finder has not passed the phone check yet.
export default async function AdminPostsPage({ searchParams }: PageProps<"/admin/posts">) {
  const raw = await searchParams;
  const parsed = adminPostFilters.safeParse(Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]).filter(([, v]) => v)));
  const f = parsed.success ? parsed.data : adminPostFilters.parse({});
  const { posts, hasMore } = await getAdminPosts(await getViewer(), f);
  const link = (state?: string) => {
    const qs = new URLSearchParams(Object.entries({ state, q: f.q, kind: f.kind }).filter((e): e is [string, string] => !!e[1]));
    return qs.size ? `/admin/posts?${qs}` : "/admin/posts";
  };

  return (
    <>
      <PageHeader title={f.state === "unchecked" ? "Not checked" : "Posts"}>
        <form action="/admin/posts" className="flex gap-2">
          {f.state && <input type="hidden" name="state" value={f.state} />}
          <Input name="q" defaultValue={f.q} placeholder="Name, breed, place, owner" className="w-72 bg-card" />
        </form>
      </PageHeader>
      <FilterLinks items={STATES.map(([s, label]) => ({ href: link(s), label, active: f.state === s }))} />

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Post</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Posted</TableHead>
              <TableHead>Reports</TableHead>
              <TableHead>State</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                  No posts.
                </TableCell>
              </TableRow>
            )}
            {posts.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="max-w-80">
                  <PostCell post={p} />
                </TableCell>
                <TableCell>
                  {p.ownerId ? (
                    <Link href={`/admin/users/${p.ownerId}`} className="hover:underline">
                      {p.ownerName}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">Guest</span>
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{when(p.createdAt)}</TableCell>
                <TableCell className={p.openReports ? "font-semibold text-lost" : "text-muted-foreground"}>{p.openReports || ""}</TableCell>
                <TableCell>
                  <StatePill status={p.status} hidden={p.hidden} unchecked={p.unchecked} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Pager base="/admin/posts" params={{ state: f.state, q: f.q, kind: f.kind }} page={f.page} hasMore={hasMore} />
    </>
  );
}
