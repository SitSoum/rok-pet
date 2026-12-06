import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Email. Brevo when BREVO_API_KEY is set, else saved as files in <repo>/.data/outbox for development.

export type Email = { to: string; subject: string; text: string; html?: string };

// =========================
// OUTBOX FOLDER (development only)
// =========================
async function saveToOutbox(email: Email): Promise<void> {
  const dir = process.env.LOCAL_OUTBOX_DIR ?? path.resolve(process.cwd(), '..', '..', '.data', 'outbox');
  await mkdir(dir, { recursive: true });
  const name = `${new Date().toISOString().replace(/[:.]/g, '-')}-${email.to.replace(/[^a-z0-9]/gi, '_')}.txt`;
  await writeFile(path.join(dir, name), `To: ${email.to}\nSubject: ${email.subject}\n\n${email.text}\n`);
  console.log(`[email] saved to outbox: ${email.subject} -> ${email.to}`);
}

// =========================
// SEND
// =========================
export async function sendEmail(email: Email): Promise<void> {
  if (process.env.BREVO_API_KEY) {
    const { sendWithBrevo } = await import('./brevo');
    return sendWithBrevo(email);
  }
  if (process.env.NODE_ENV === 'production') throw new Error('BREVO_API_KEY is not set: production needs real email');
  return saveToOutbox(email);
}
