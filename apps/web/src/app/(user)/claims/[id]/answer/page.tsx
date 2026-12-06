// (user)/claims/[id]/answer/page.tsx
import { getClaimForFinder } from "@rokpet/core/claims/claim.service";
import { AppError } from "@rokpet/core/shared/errors";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { CallButtons } from "@/components/feedback/CallButtons";
import { EmptyState } from "@/components/feedback/EmptyState";
import { SafetyNote } from "@/components/feedback/Note";
import { StateScreen } from "@/components/feedback/StateScreen";
import { MobilePage } from "@/components/layout/MobilePage";
import { TopBar } from "@/components/layout/TopBar";
import { PetPhoto } from "@/components/pets/PetPhoto";
import { requireViewer } from "@/lib/viewer";
import { AnswerButtons } from "./components/AnswerButtons";

// The finder checks the owner's answer: yes shares both numbers, no keeps them hidden
// (deck page 8, screen 6)
export default async function AnswerClaimPage({ params }: PageProps<"/claims/[id]/answer">) {
  const { id } = await params;
  const viewer = await requireViewer(`/claims/${id}/answer`);
  const t = await getTranslations("answer");
  const tc = await getTranslations("claim");

  let claim;
  try {
    claim = await getClaimForFinder(viewer, id);
  } catch (err) {
    if (err instanceof AppError && err.status === 403) {
      return (
        <MobilePage>
          <TopBar title={t("title")} backHref="/" />
          <EmptyState title={t("notYoursTitle")} text={t("notYours")} />
        </MobilePage>
      );
    }
    if (err instanceof AppError) notFound();
    throw err;
  }
  const late = claim.status === "expired" || (claim.status === "waiting" && new Date(claim.expiresAt) < new Date());

  return (
    <MobilePage>
      <TopBar title={t("title")} backHref="/me/posts" />

      {/* WAITING FOR MY ANSWER */}
      {claim.status === "waiting" && !late && (
        <>
          <div className="space-y-4 p-4">
            <p className="text-sm">{t("someoneSays")}</p>
            <section className="grid grid-cols-2 gap-2">
              <PetPhoto src={claim.lost.photoUrl} alt={tc("yourPost")} petType={claim.lost.petType} className="aspect-square rounded-lg" />
              {claim.answerPhotoUrl ? (
                <PetPhoto src={claim.answerPhotoUrl} alt={tc("oldPhoto")} petType={claim.lost.petType} className="aspect-square rounded-lg" />
              ) : (
                <p className="grid aspect-square place-items-center rounded-lg bg-secondary p-3 text-center text-xs text-muted-foreground">{t("noPhoto")}</p>
              )}
            </section>
            <section className="space-y-1">
              <h2 className="text-sm font-medium text-muted-foreground">{t("theirAnswer")}</h2>
              <p className="whitespace-pre-line rounded-lg bg-card p-3 text-base">{claim.answerText}</p>
            </section>
            <p className="font-semibold">{t("question")}</p>
          </div>
          <AnswerButtons claimId={claim.id} phoneVerified={viewer.phoneVerified} />
        </>
      )}

      {/* ANSWERED OR TOO LATE */}
      {claim.status === "yes" && (
        <StateScreen tone="done" title={t("saidYesTitle")} text={claim.owner ? t("ownerCanCall", { name: claim.owner.name }) : undefined}>
          <div className="space-y-4">
            {claim.owner && <CallButtons phone={claim.owner.phone} phoneText={claim.owner.phoneText} />}
            <SafetyNote forFinder className="text-left" />
            <Link href="/me/posts" className="block text-sm font-semibold text-primary">
              {t("closeReport")}
            </Link>
          </div>
        </StateScreen>
      )}
      {claim.status === "no" && <StateScreen tone="no" title={t("saidNoTitle")} text={t("saidNoText")} />}
      {late && <StateScreen tone="late" title={tc("expiredTitle")} text={t("expired")} />}
    </MobilePage>
  );
}
