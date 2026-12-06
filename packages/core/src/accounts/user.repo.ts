import { db, schema } from '@rokpet/db';
import { eq } from 'drizzle-orm';

// Language for emails, saved when the person switches it on the site
export async function setUserLocale(userId: string, locale: 'en' | 'km'): Promise<void> {
  await db.update(schema.user).set({ locale }).where(eq(schema.user.id, userId));
}

// Who to email or call: only services use this, pages never get the raw row
export type Contact = { id: string; name: string; email: string; locale: 'en' | 'km'; phone: string | null };

export async function findContact(userId: string): Promise<Contact | null> {
  const [row] = await db
    .select({
      id: schema.user.id,
      name: schema.user.name,
      email: schema.user.email,
      locale: schema.user.locale,
      phone: schema.user.phoneNumber,
      verified: schema.user.phoneNumberVerified,
    })
    .from(schema.user)
    .where(eq(schema.user.id, userId))
    .limit(1);
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    locale: row.locale === 'km' ? 'km' : 'en',
    phone: row.verified ? row.phone : null,
  };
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
