"use client";

import { useTranslations } from "next-intl";
import { ApiError } from "./api";

// Turns an ApiError (or a zod message code) into the sentence from the "errors" section
export function useErrorText() {
  const t = useTranslations("errors");
  return (err: unknown): string => {
    const code = err instanceof ApiError ? err.code : typeof err === "string" ? err : err instanceof TypeError ? "network" : "server_error";
    return t.has(code as never) ? t(code as never) : t("server_error");
  };
}
