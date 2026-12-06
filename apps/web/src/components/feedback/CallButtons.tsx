"use client";

import { Copy, Phone } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { alertSuccess } from "@/lib/alert";
import { Button } from "@/components/ui/button";

// =========================
// CALL BUTTONS
// =========================
// Shown only after a "yes": call the other person, or copy their number.
export function CallButtons({ phone, phoneText }: { phone: string; phoneText: string }) {
  const t = useTranslations();
  const copy = async () => {
    await navigator.clipboard.writeText(phoneText);
    alertSuccess(t("common.copied"));
  };
  return (
    <div className="space-y-2.5">
      <Button asChild size="cta">
        <a href={`tel:${phone}`}>
          <Phone className="size-5" />
          {t("claim.call", { phone: phoneText })}
        </a>
      </Button>
      <Button size="cta" variant="brandOutline" onClick={copy}>
        <Copy className="size-5" />
        {t("claim.copyNumber")}
      </Button>
    </div>
  );
}
