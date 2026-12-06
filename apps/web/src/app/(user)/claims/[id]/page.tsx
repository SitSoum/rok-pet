// (user)/claims/[id]/page.tsx
import { getClaimForOwner } from "@rokpet/core/claims/claim.service";
import { AppError } from "@rokpet/core/shared/errors";
import { Check } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { CallButtons } from "@/components/feedback/CallButtons";
import { SafetyNote } from "@/components/feedback/Note";
import { StateScreen } from "@/components/feedback/StateScreen";
import { MobilePage } from "@/components/layout/MobilePage";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { requireViewer } from "@/lib/viewer";

// The owner's claim: waiting, no, no answer in time, or yes with the finder's number
// (deck page 8, screens 2 to 5)
export default async function ClaimPage({ params }: PageProps<"/claims/[id]">) {
  const { id } = await params;
  const viewer = await requireViewer(`/claims/${id}`);
  const t = await getTranslations("claim");
  const ta = await getTranslations("alerts");
  const claim = await getClaimForOwner(viewer, id).catch((err) => {
    if (err instanceof AppError) notFound();
    throw err;
  });
  const name = claim.lost.name ?? ta("yourPet");
  // for the start of a sentence ("Your pet is home?")
  const Name = name.charAt(0).toUpperCase() + name.slice(1);

  return (
    <MobilePage>
      <TopBar title={t("title", { name })} backHref="/alerts" />

      {/* WAITING */}
      {claim.status === "waiting" && (
        <StateScreen tone="waiting" title={t("waitingTitle")} text={t("waitingText")}>
          <ol className="space-y-3 text-left text-sm">
            {[t("stepSent"), t("stepChecks"), t("stepNumber")].map((step, i) => (
              <li key={step} className="flex items-center gap-3">
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold", i === 0 ? "bg-found text-white" : "bg-secondary text-secondary-foreground")}>
                  {i === 0 ? <Check className="size-4" /> : i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <Button asChild size="cta" variant="brandOutline" className="mt-8">
            <Link href="/me/posts">{t("backToPosts")}</Link>
          </Button>
        </StateScreen>
      )}

      {/* NO */}
      {claim.status === "no" && (
        <StateScreen tone="no" title={t("noTitle")} text={t("noText", { name })}>
          <div className="space-y-2.5">
            <Button asChild size="cta">
              <Link href="/alerts">{t("seeOthers")}</Link>
            </Button>
            <Button asChild size="cta" variant="brandOutline">
              <Link href={`/posts/${claim.lost.id}`}>{t("backToPost")}</Link>
            </Button>
          </div>
        </StateScreen>
      )}

      {/* NO ANSWER IN TIME */}
      {claim.status === "expired" && (
        <StateScreen tone="late" title={t("expiredTitle")} text={t("expiredText")}>
          <div className="space-y-2.5">
            <Button asChild size="cta">
              <Link href={`/claims/new?found=${claim.found.id}&lost=${claim.lost.id}`}>{t("sendAgain")}</Link>
            </Button>
            <Button asChild size="cta" variant="brandOutline">
              <Link href="/alerts">{t("keepLooking")}</Link>
            </Button>
          </div>
        </StateScreen>
      )}

      {/* YES */}
      {claim.status === "yes" && (
        <StateScreen
          tone="done"
          title={t("yesTitle")}
          text={claim.finder ? t("finderName", { name: claim.finder.name, pet: name }) : undefined}
        >
          <div className="space-y-4">
            {claim.found.petNow === "with_finder" && <p className="text-sm font-medium text-found">{t("withThemNow")}</p>}
            {claim.finder && <CallButtons phone={claim.finder.phone} phoneText={claim.finder.phoneText} />}
            <SafetyNote withMeet className="text-left" />
            <Link href="/me/posts" className="block text-sm font-semibold text-primary">
              {t("closeHome", { name: Name })}
            </Link>
          </div>
        </StateScreen>
      )}
    </MobilePage>
  );
}
