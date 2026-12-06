import type { Email } from './email';

// Brevo transactional email (filled in once the Brevo key is ready)
export async function sendWithBrevo(_email: Email): Promise<void> {
  throw new Error('Brevo is not set up yet');
}
