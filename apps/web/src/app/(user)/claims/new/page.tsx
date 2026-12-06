// (user)/claims/new/page.tsx
import { getClaimStart } from "@rokpet/core/claims/claim.service";
import { AppError } from "@rokpet/core/shared/errors";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/feedback/EmptyState";
import { MobilePage } from "@/components/layout/MobilePage";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { requireViewer } from "@/lib/viewer";
import { ClaimForm } from "./components/ClaimForm";

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

// "This is my pet": prove it to the finder (deck page 8, screen 1)
export default async function NewClaimPage({ searchParams }: PageProps<"/claims/new">) {
  const q = await searchParams;
  const query = { matchId: one(q.match), foundId: one(q.found), lostId: one(q.lost) };
  const here = `/claims/new?${new URLSearchParams(Object.entries({ match: query.matchId, found: query.foundId, lost: query.lostId }).filter(([, v]) => v) as [string, string][])}`;
  const viewer = await requireViewer(here);
  // the finder gets the owner's number on "yes", so it must be a checked one
  if (!viewer.phoneVerified) redirect(`/me/phone?next=${encodeURIComponent(here)}`);

  const t = await getTranslations("claim");
  const ta = await getTranslations("alerts");
  const start = await getClaimStart(viewer, query).catch((err) => {
    if (err instanceof AppError) notFound();
    throw err;
  });

  // a claim already waits (or was answered): show it instead of a second form
  if (start.waitingClaimId) redirect(`/claims/${start.waitingClaimId}`);

  return (
    <MobilePage>
      {/* HEADER */}
      <TopBar title={t("proveTitle")} backHref={`/posts/${start.found.id}`} />

      {/* FORM */}
      {start.lostOptions.length === 0 ? (
        <EmptyState title={ta("noPostsTitle")} text={ta("noPostsText")}>
          <Button asChild size="cta">
            <Link href="/post/lost">{t("postLost")}</Link>
          </Button>
        </EmptyState>
      ) : (
        <ClaimForm found={start.found} lostOptions={start.lostOptions} lostId={start.lostId} />
      )}
    </MobilePage>
  );
}
