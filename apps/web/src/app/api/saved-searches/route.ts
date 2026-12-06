import { savedSearchInput } from "@rokpet/core/alerts/savedSearch.rules";
import { createSavedSearch } from "@rokpet/core/alerts/savedSearch.service";
import { getLocale } from "next-intl/server";
import { readJson, route } from "@/lib/route";

// POST /api/saved-searches { filters, email?, fingerprint? } -> { id }   (visitors give an email)
export const POST = route("public", async ({ req, viewer }) => {
  const input = await readJson(req, savedSearchInput);
  const locale = (await getLocale()) === "km" ? "km" : "en";
  return { id: await createSavedSearch(viewer, input, locale) };
});
