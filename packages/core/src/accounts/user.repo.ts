import { db, schema } from '@rokpet/db';
import { eq } from 'drizzle-orm';

// Language for emails, saved when the person switches it on the site
export async function setUserLocale(userId: string, locale: 'en' | 'km'): Promise<void> {
  await db.update(schema.user).set({ locale }).where(eq(schema.user.id, userId));
}

// =========================
// DEVELOPMENT SEED ONLY
// =========================
export async function devSetPhoneAndRole(email: string, phone: string | null, role: 'user' | 'staff' | 'admin'): Promise<void> {
  await db
    .update(schema.user)
    .set({ phoneNumber: phone, phoneNumberVerified: !!phone, role, emailVerified: true })
    .where(eq(schema.user.email, email));
}
