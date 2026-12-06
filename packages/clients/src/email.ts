import { saveDevMessage } from './devOutbox';

// Email. Brevo when BREVO_API_KEY is set, else saved as files in <repo>/.data/outbox for development.

export type Email = { to: string; subject: string; text: string; html?: string };

// =========================
// SEND
// =========================
export async function sendEmail(email: Email): Promise<void> {
  if (process.env.BREVO_API_KEY) {
    const { sendWithBrevo } = await import('./brevo');
    return sendWithBrevo(email);
  }
  if (process.env.NODE_ENV === 'production') throw new Error('BREVO_API_KEY is not set: production needs real email');
  await saveDevMessage(`email-${email.to}`, `To: ${email.to}\nSubject: ${email.subject}\n\n${email.text}\n`);
}
