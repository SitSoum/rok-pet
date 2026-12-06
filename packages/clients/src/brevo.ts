import type { Email } from './email';

// Brevo transactional email: POST /v3/smtp/email with the account's API key.
// The sender address must be one Brevo has verified (Senders in the Brevo dashboard).

const API = 'https://api.brevo.com/v3/smtp/email';

function sender(): { email: string; name: string } {
  const email = process.env.BREVO_SENDER_EMAIL;
  if (!email) throw new Error('BREVO_SENDER_EMAIL is not set');
  return { email, name: process.env.BREVO_SENDER_NAME ?? 'Rok Pet' };
}

// =========================
// SEND
// =========================
// Any failure throws, so the send-email job retries and the worker log shows why.
export async function sendWithBrevo(email: Email): Promise<void> {
  const res = await fetch(API, {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY ?? '',
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      sender: sender(),
      to: [{ email: email.to }],
      subject: email.subject,
      textContent: email.text,
      ...(email.html ? { htmlContent: email.html } : {}),
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Brevo answered ${res.status}: ${detail.slice(0, 200)}`);
  }
}
