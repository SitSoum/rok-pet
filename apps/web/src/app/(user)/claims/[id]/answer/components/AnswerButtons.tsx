"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { alertError } from "@/lib/alert";
import { BottomBar } from "@/components/feedback/BottomBar";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useErrorText } from "@/lib/errorText";

// Yes shares my number, so it needs a checked phone first; No never does
export function AnswerButtons({ claimId, phoneVerified }: { claimId: string; phoneVerified: boolean }) {
  const t = useTranslations("answer");
  const router = useRouter();
  const errorText = useErrorText();
  const [busy, setBusy] = useState(false);

  const answer = async (yes: boolean) => {
    setBusy(true);
    try {
      await api(`/api/claims/${claimId}/answer`, { method: "POST", json: { yes } });
      router.refresh();
    } catch (err) {
      alertError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <BottomBar>
      {phoneVerified ? (
        <Button size="cta" disabled={busy} onClick={() => answer(true)}>
          {t("yes")}
        </Button>
      ) : (
        <>
          <p className="text-center text-xs text-muted-foreground">{t("checkPhoneFirst")}</p>
          <Button asChild size="cta">
            <Link href={`/me/phone?next=${encodeURIComponent(`/claims/${claimId}/answer`)}`}>{t("yes")}</Link>
          </Button>
        </>
      )}
      <Button size="cta" variant="brandOutline" disabled={busy} onClick={() => answer(false)}>
        {t("no")}
      </Button>
    </BottomBar>
  );
}
