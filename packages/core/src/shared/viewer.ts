// The signed-in person, as services need them (built from the Better Auth session)
export type Viewer = {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'staff' | 'admin';
  phoneNumber: string | null;
  phoneVerified: boolean;
  locale: 'en' | 'km';
};

export const isStaff = (v: Viewer | null) => v?.role === 'staff' || v?.role === 'admin';

export function appUrl(path = ''): string {
  const base = process.env.APP_URL ?? process.env.BETTER_AUTH_URL ?? 'http://localhost:3000';
  return `${base.replace(/\/$/, '')}${path}`;
}
