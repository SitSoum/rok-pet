import { alertsOnInput } from "@rokpet/core/alerts/savedSearch.rules";
import { deleteSavedSearch, setSavedSearchAlerts } from "@rokpet/core/alerts/savedSearch.service";
import { readJson, route } from "@/lib/route";

// POST /api/saved-searches/:id { alertsOn }   DELETE /api/saved-searches/:id   (owner only)
export const POST = route<{ id: string }>("user", async ({ req, params, viewer }) => {
  const { alertsOn } = await readJson(req, alertsOnInput);
  await setSavedSearchAlerts(viewer!, params.id, alertsOn);
});

export const DELETE = route<{ id: string }>("user", async ({ params, viewer }) => {
  await deleteSavedSearch(viewer!, params.id);
});
