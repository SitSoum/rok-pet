import { deliverEmail, type EmailJob } from '@rokpet/core/alerts/emails';

// One email. A failure throws, so pg-boss retries it with backoff.
export async function sendEmail(data: EmailJob) {
  await deliverEmail(data);
}
