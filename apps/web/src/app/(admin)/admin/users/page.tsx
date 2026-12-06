// (admin)/admin/users/page.tsx
import { getAdminUsers } from "@rokpet/core/admin/admin.service";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { Pager } from "@/components/admin/Pager";
import { ShowPhone } from "@/components/admin/ShowPhone";
import { when } from "@/components/admin/format";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getViewer } from "@/lib/viewer";

// Users with their role, masked phone (Show is logged), posts and ban state
export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" && sp.q.trim() ? sp.q.trim().slice(0, 60) : undefined;
  const page = Math.max(1, Math.min(500, Number(sp.page) || 1));
  const { users, hasMore } = await getAdminUsers(await getViewer(), q, page);

  return (
    <>
      <PageHeader title="Users">
        <form action="/admin/users">
          <Input name="q" defaultValue={q} placeholder="Name, email or phone" className="w-72 bg-card" />
        </form>
      </PageHeader>
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Posts</TableHead>
              <TableHead>Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell>
                  <Link href={`/admin/users/${u.id}`} className="font-medium hover:underline">
                    {u.name}
                  </Link>
                  {u.banned && <span className="ml-2 text-xs font-semibold text-lost">Banned</span>}
                </TableCell>
                <TableCell className="text-muted-foreground">{u.email}</TableCell>
                <TableCell>
                  <ShowPhone userId={u.id} masked={u.maskedPhone} />
                </TableCell>
                <TableCell className="capitalize">{u.role}</TableCell>
                <TableCell>{u.posts}</TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{when(u.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Pager base="/admin/users" params={{ q }} page={page} hasMore={hasMore} />
    </>
  );
}
