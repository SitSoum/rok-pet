import { sendSavedSearchAlerts } from '@rokpet/core/alerts/savedSearch.service';

// Every hour: one email per saved search that has new posts
export async function sendAlerts() {
  const n = await sendSavedSearchAlerts();
  if (n > 0) console.log(`[send-alerts] ${n} emails`);
}
