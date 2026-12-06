"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Field } from "@/components/form/Field";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { useErrorText } from "@/lib/errorText";

const REASONS = ["asks_for_money", "fake_photo", "not_a_pet_post", "other"] as const;

// =========================
// REPORT SHEET
// =========================
// Pick a reason (money first), optional details, send. The poster never sees who reported.
export function ReportSheet({ postId, open, onOpenChange }: { postId: string; open: boolean; onOpenChange: (o: boolean) => void }) {
  const t = useTranslations("report");
  const router = useRouter();
  const errorText = useErrorText();
  const [reason, setReason] = useState<(typeof REASONS)[number]>("asks_for_money");
  const [details, setDetails] = useState("");
  const [sending, setSending] = useState(false);

  const send = async () => {
    setSending(true);
    try {
      await api(`/api/posts/${postId}/report`, { method: "POST", json: { reason, details } });
      router.push(`/posts/${postId}/reported`);
    } catch (err) {
      toast.error(errorText(err));
      setSending(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-2xl">
        <SheetHeader>
          <SheetTitle>{t("title")}</SheetTitle>
          <p className="text-sm text-muted-foreground">{t("question")}</p>
        </SheetHeader>

        <div className="space-y-4 px-4 pb-4">
          {/* REASON */}
          <RadioGroup value={reason} onValueChange={(v) => setReason(v as typeof reason)} className="gap-0">
            {REASONS.map((r) => (
              <Label key={r} htmlFor={`r-${r}`} className="flex min-h-12 items-center gap-3 border-b text-sm font-normal last:border-0">
                <RadioGroupItem id={`r-${r}`} value={r} />
                {t(r)}
              </Label>
            ))}
          </RadioGroup>

          {/* DETAILS */}
          <Field id="details" label={t("details")}>
            <Textarea id="details" value={details} maxLength={300} onChange={(e) => setDetails(e.target.value)} className="text-base" />
          </Field>

          <Button size="cta" onClick={send} disabled={sending}>
            {t("send")}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
