// (admin)/admin/posts/[id]/page.tsx
import { getAdminPost } from "@rokpet/core/admin/admin.service";
import { AppError } from "@rokpet/core/shared/errors";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LogList } from "@/components/admin/LogList";
import { PageHeader } from "@/components/admin/PageHeader";
import { adminPetTitle } from "@/components/admin/PostCell";
import { ReasonDialog } from "@/components/admin/ReasonDialog";
import { ShowPhone } from "@/components/admin/ShowPhone";
import { StatePill } from "@/components/admin/StatePill";
import { REASON_LABEL, when } from "@/components/admin/format";
import { PetPhoto } from "@/components/pets/PetPhoto";
import { getViewer } from "@/lib/viewer";

// One post for staff: photos, details (never the secret mark), owner, reports, actions, its log
export default async function AdminPostPage({ params }: PageProps<"/admin/posts/[id]">) {
  const { id } = await params;
  const data = await getAdminPost(await getViewer(), id).catch((err) => {
    if (err instanceof AppError) notFound();
    throw err;
  });
  const { post, owner, reports } = data;
  const openReports = reports.filter((r) => r.status === "open").length;
  const details: [string, string | null][] = [
    ["Kind", post.kind === "lost" ? "Lost" : "Found"],
    ["Type", post.petType],
    ["Sex", post.sex],
    ["Colours", post.colours.join(", ")],
    ["Breed", post.breed],
    ["Collar", post.hasCollar == null ? null : post.hasCollar ? "Yes" : "No"],
    ["Marks anyone can see", post.publicMarks],
    ["Pet now", post.petNow?.replaceAll("_", " ") ?? null],
    ["Reward", post.rewardUsd ? `$${post.rewardUsd}` : null],
    ["Place", `${post.placeText} (${post.lat.toFixed(5)}, ${post.lng.toFixed(5)})`],
    ["Seen", when(post.seenAt)],
    ["Posted", when(post.createdAt)],
    ["Phone check", post.kind === "found" ? (post.finishedAt ? when(post.finishedAt) : "Not yet") : null],
    ["Closed", post.closedAt ? when(post.closedAt) : null],
  ];

  return (
    <>
      <PageHeader title={adminPetTitle(post)} subtitle={`${post.kind === "lost" ? "Lost post" : "Found report"} ${post.id.slice(0, 8)}`}>
        <div className="flex items-center gap-2">
          <StatePill status={post.status} hidden={!!post.hiddenAt} unchecked={post.kind === "found" && !post.finishedAt} />
          <Link href={`/posts/${post.id}`} className="text-sm font-medium text-primary">
            Public page
          </Link>
          {post.hiddenAt ? (
            <ReasonDialog
              label="Restore"
              title="Restore this post?"
              description="It shows to everyone again. Say why."
              endpoint={`/api/admin/posts/${post.id}/restore`}
              confirm="Restore"
              variant="outline"
            />
          ) : (
            <ReasonDialog
              label="Hide"
              title="Hide this post?"
              description="Only its owner and staff will see it. Its open reports close as acted on. Say why."
              endpoint={`/api/admin/posts/${post.id}/hide`}
              confirm="Hide post"
              variant="destructive"
            />
          )}
          {openReports > 0 && !post.hiddenAt && (
            <ReasonDialog
              label="Dismiss reports"
              title="Dismiss the open reports?"
              description="The post stays up and its open reports close."
              endpoint={`/api/admin/posts/${post.id}/dismiss`}
              confirm="Dismiss"
              variant="outline"
              reasonRequired={false}
            />
          )}
        </div>
      </PageHeader>

      {post.hiddenAt && (
        <p className="mb-4 rounded-lg bg-neutral-900 px-4 py-3 text-sm text-white">
          Hidden {when(post.hiddenAt)}: {post.hiddenReason}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* PHOTOS */}
          <section className="flex gap-3">
            {post.photos.length === 0 && <PetPhoto src={null} alt="" petType={post.petType} className="size-48 rounded-lg" />}
            {post.photos.map((src) => (
              <a key={src} href={src} target="_blank" rel="noreferrer">
                <PetPhoto src={src} alt="" petType={post.petType} className="size-48 rounded-lg" />
              </a>
            ))}
          </section>

          {/* DETAILS */}
          <section className="rounded-lg border bg-card p-5">
            <h2 className="mb-3 font-semibold">Details</h2>
            <dl className="grid grid-cols-[180px_1fr] gap-x-4 gap-y-2 text-sm">
              {details
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
            </dl>
            <p className="mt-4 text-xs text-muted-foreground">The secret mark is never shown, to staff either.</p>
          </section>

          {/* REPORTS */}
          <section className="rounded-lg border bg-card p-5">
            <h2 className="mb-3 font-semibold">Reports ({reports.length})</h2>
            {reports.length === 0 ? (
              <p className="text-sm text-muted-foreground">No reports.</p>
            ) : (
              <ul className="divide-y text-sm">
                {reports.map((r) => (
                  <li key={r.id} className="py-2.5">
                    <p>
                      <span className="font-medium">{REASON_LABEL[r.reason] ?? r.reason}</span>
                      <span className="text-muted-foreground">
                        {" "}
                        by {r.reporterName ?? "a visitor"}, {when(r.createdAt)}, {r.status === "open" ? "open" : r.status === "acted" ? "acted on" : "dismissed"}
                      </span>
                    </p>
                    {r.details && <p className="mt-0.5 text-muted-foreground">{r.details}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-6">
          {/* OWNER */}
          <section className="rounded-lg border bg-card p-5 text-sm">
            <h2 className="mb-3 font-semibold">Owner</h2>
            {owner ? (
              <dl className="space-y-1.5">
                <dd>
                  <Link href={`/admin/users/${owner.id}`} className="font-medium hover:underline">
                    {owner.name}
                  </Link>
                  {owner.banned && <span className="ml-2 text-xs font-semibold text-lost">Banned</span>}
                </dd>
                <dd className="text-muted-foreground">{owner.email}</dd>
                <dd>
                  <ShowPhone userId={owner.id} masked={owner.maskedPhone} />
                </dd>
              </dl>
            ) : (
              <p className="text-muted-foreground">Guest report, not finished yet. Email: {post.guestEmail ?? "none"}</p>
            )}
          </section>

          {/* LOG */}
          <section className="rounded-lg border bg-card p-5">
            <h2 className="mb-3 font-semibold">Staff actions</h2>
            <LogList rows={data.log} />
          </section>
        </div>
      </div>
    </>
  );
}
