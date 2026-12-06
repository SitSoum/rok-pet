// (admin)/admin/users/[id]/page.tsx
import { getAdminUser } from "@rokpet/core/admin/admin.service";
import { AppError } from "@rokpet/core/shared/errors";
import { notFound } from "next/navigation";
import { LogList } from "@/components/admin/LogList";
import { PageHeader } from "@/components/admin/PageHeader";
import { PostCell } from "@/components/admin/PostCell";
import { ReasonDialog } from "@/components/admin/ReasonDialog";
import { ShowPhone } from "@/components/admin/ShowPhone";
import { StatePill } from "@/components/admin/StatePill";
import { when } from "@/components/admin/format";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { getViewer } from "@/lib/viewer";

// One user: contact (phone masked), posts, ban or unban (admins only, FR-23), their log
export default async function AdminUserPage({ params }: PageProps<"/admin/users/[id]">) {
  const { id } = await params;
  const viewer = await getViewer();
  const { user, posts, log } = await getAdminUser(viewer, id).catch((err) => {
    if (err instanceof AppError) notFound();
    throw err;
  });
  const canBan = viewer?.role === "admin" && viewer.id !== user.id && user.role !== "admin";

  return (
    <>
      <PageHeader title={user.name} subtitle={`${user.role.charAt(0).toUpperCase()}${user.role.slice(1)}, joined ${when(user.createdAt)}`}>
        {canBan &&
          (user.banned ? (
            <ReasonDialog
              label="Unban"
              title={`Unban ${user.name}?`}
              description="They can sign in and post again. Say why."
              endpoint={`/api/admin/users/${user.id}/unban`}
              confirm="Unban"
              variant="outline"
            />
          ) : (
            <ReasonDialog
              label="Ban"
              title={`Ban ${user.name}?`}
              description="They are signed out everywhere at once and can't sign in. Their posts stay as they are; hide them one by one if needed. Say why."
              endpoint={`/api/admin/users/${user.id}/ban`}
              confirm="Ban user"
              variant="destructive"
            />
          ))}
      </PageHeader>

      {user.banned && <p className="mb-4 rounded-lg bg-neutral-900 px-4 py-3 text-sm text-white">Banned: {user.banReason}</p>}

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* CONTACT */}
          <section className="rounded-lg border bg-card p-5 text-sm">
            <h2 className="mb-3 font-semibold">Contact</h2>
            <dl className="grid grid-cols-[120px_1fr] gap-y-2">
              <dt className="text-muted-foreground">Email</dt>
              <dd>{user.email}</dd>
              <dt className="text-muted-foreground">Phone</dt>
              <dd>
                <ShowPhone userId={user.id} masked={user.maskedPhone} />
              </dd>
            </dl>
          </section>

          {/* POSTS */}
          <section className="rounded-lg border bg-card">
            <h2 className="px-5 pt-5 font-semibold">Posts ({posts.length})</h2>
            {posts.length === 0 ? (
              <p className="p-5 text-sm text-muted-foreground">No posts.</p>
            ) : (
              <Table>
                <TableBody>
                  {posts.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="max-w-80 pl-5">
                        <PostCell post={p} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">{when(p.createdAt)}</TableCell>
                      <TableCell>
                        <StatePill status={p.status} hidden={p.hidden} unchecked={p.unchecked} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </section>
        </div>

        {/* LOG */}
        <section className="h-fit rounded-lg border bg-card p-5">
          <h2 className="mb-3 font-semibold">Staff actions</h2>
          <LogList rows={log} />
        </section>
      </div>
    </>
  );
}
