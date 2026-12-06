"use client";

import { CheckCircle, PaperPlaneTilt } from "@phosphor-icons/react";
import { DEFAULT_COUNTRY, formatPhone, normalizePhone, type CountryCode } from "@rokpet/core/accounts/phone";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { BottomBar } from "@/components/feedback/BottomBar";
import { Note } from "@/components/feedback/Note";
import { PhoneField } from "@/components/form/PhoneField";
import type { CountryOption } from "@/lib/countries";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type Step = "number" | "telegram" | "code" | "done";
const RESEND_SECONDS = 45;

// =========================
// PHONE CHECK
// =========================
// 1. type the number  2. (first time) open the bot and share the contact  3. type the 6-digit code
export function PhoneCheck({
  backTo,
  verifiedPhone,
  botName,
  countries,
}: {
  backTo: string;
  verifiedPhone: string | null;
  botName: string;
  countries: CountryOption[];
}) {
  const t = useTranslations("phone");
  const tErr = useTranslations("errors");
  const router = useRouter();
  const [step, setStep] = useState<Step>(verifiedPhone ? "done" : "number");
  const [raw, setRaw] = useState("");
  const [country, setCountry] = useState<CountryCode>(DEFAULT_COUNTRY);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const phone = normalizePhone(raw, country);
  const botLink = `https://t.me/${botName}?start=link`;

  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  // =========================
  // SEND CODE
  // =========================
  const sendCode = async () => {
    if (!phone) return setError(tErr("bad_phone"));
    setBusy(true);
    setError("");
    const { error: err } = await authClient.phoneNumber.sendOtp({ phoneNumber: phone });
    setBusy(false);
    if (err) {
      if (err.code === "INVALID_PHONE_NUMBER") return setError(tErr("bad_phone"));
      // the bot has no chat for this number yet
      setStep("telegram");
      return;
    }
    setCode("");
    setWait(RESEND_SECONDS);
    setStep("code");
  };

  // =========================
  // VERIFY
  // =========================
  const verify = async (value = code) => {
    if (!phone || value.length !== 6) return;
    setBusy(true);
    setError("");
    const { error: err } = await authClient.phoneNumber.verify({ phoneNumber: phone, code: value, updatePhoneNumber: true });
    if (err) {
      setBusy(false);
      setCode("");
      const map: Record<string, string> = { OTP_EXPIRED: t("expired"), TOO_MANY_ATTEMPTS: t("tooMany"), PHONE_NUMBER_EXIST: t("taken") };
      return setError(map[err.code ?? ""] ?? t("wrongCode"));
    }
    // unchecked found reports of this person become checked
    await api("/api/me/finish-reports", { method: "POST" }).catch(() => undefined);
    setBusy(false);
    setStep("done");
    router.refresh();
  };

  return (
    <>
      <section className="flex-1 space-y-5 bg-card p-5">
        {/* NUMBER */}
        {step === "number" && (
          <>
            <PhoneField
              label={t("yourPhone")}
              value={raw}
              onChange={(v) => {
                setRaw(v);
                setError("");
              }}
              country={country}
              onCountryChange={setCountry}
              countries={countries}
              error={error}
              help={t("why")}
            />
          </>
        )}

        {/* TELEGRAM */}
        {step === "telegram" && (
          <div className="space-y-4 text-center">
            <h2 className="font-semibold">{t("openTelegramTitle")}</h2>
            <Button asChild size="cta" className="bg-[#1d74b8] hover:bg-[#1d74b8]/90">
              <a href={botLink} target="_blank" rel="noreferrer">
                <PaperPlaneTilt weight="fill" />
                {t("openTelegram")}
              </a>
            </Button>
            {/* QR: on a laptop, Telegram is often only on the phone */}
            <div className="hidden flex-col items-center gap-2 pt-1 md:flex">
              <p className="text-sm font-semibold">{t("scanTitle")}</p>
              <QRCodeSVG value={botLink} size={168} marginSize={2} title={t("openTelegram")} className="rounded-lg bg-white" />
              <p className="max-w-64 text-sm text-muted-foreground">{t("scanHelp")}</p>
            </div>
            <Note className="text-left">{t("botSteps")}</Note>
            <a href="https://telegram.org/apps" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-sm text-[#1d74b8]">
              {t("noTelegram")}
            </a>
          </div>
        )}

        {/* CODE */}
        {step === "code" && phone && (
          <div className="space-y-4 text-center">
            <h2 className="font-semibold">{t("enterCode")}</h2>
            <p className="text-sm text-muted-foreground">{t("sentTo", { phone: formatPhone(phone) })}</p>
            <div className="flex justify-center">
              <InputOTP
                maxLength={6}
                value={code}
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                onChange={(v) => {
                  setCode(v);
                  if (v.length === 6) void verify(v);
                }}
              >
                <InputOTPGroup>
                  {Array.from({ length: 6 }, (_, i) => (
                    <InputOTPSlot key={i} index={i} className="size-12 text-lg" />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-destructive" role="alert">{error}</p>}
            <div className="flex flex-col items-center">
              {wait > 0 ? (
                <p className="text-sm text-muted-foreground">{t("sendAgainIn", { seconds: wait })}</p>
              ) : (
                <button type="button" onClick={sendCode} className="min-h-11 text-sm font-semibold text-secondary-foreground">
                  {t("sendAgain")}
                </button>
              )}
              <button type="button" onClick={() => setStep("number")} className="min-h-11 text-sm text-secondary-foreground">
                {t("changeNumber")}
              </button>
            </div>
          </div>
        )}

        {/* DONE */}
        {step === "done" && (
          <div className="flex items-start gap-3 rounded-lg bg-found px-4 py-3 text-white">
            <CheckCircle weight="fill" className="mt-0.5 size-5 shrink-0" />
            <p className="text-sm font-medium">
              {t("verified")}
              {verifiedPhone && <span className="block opacity-90">{verifiedPhone}</span>}
            </p>
          </div>
        )}
      </section>

      {/* ACTIONS */}
      <BottomBar>
        {step === "number" && (
          <Button size="cta" onClick={sendCode} disabled={busy || !raw}>
            {t("verify")}
          </Button>
        )}
        {step === "telegram" && (
          <Button size="cta" variant="brandOutline" onClick={sendCode} disabled={busy}>
            {t("haveShared")}
          </Button>
        )}
        {step === "code" && (
          <Button size="cta" onClick={() => verify()} disabled={busy || code.length !== 6}>
            {t("submit")}
          </Button>
        )}
        {step === "done" && (
          <Button size="cta" onClick={() => router.push(backTo)}>
            {t("continue")}
          </Button>
        )}
      </BottomBar>
    </>
  );
}
