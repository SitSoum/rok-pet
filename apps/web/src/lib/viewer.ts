import type { Viewer } from "@rokpet/core/shared/viewer";
import { redirect } from "next/navigation";
import { getSession } from "./session";

// =========================
// SESSION -> VIEWER
// =========================
// Services take a Viewer, never the raw session.
export async function getViewer(): Promise<Viewer | null> {
  const session = await getSession();
  if (!session) return null;
  const u = session.user;
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role === "admin" || u.role === "staff" ? u.role : "user",
    phoneNumber: u.phoneNumber ?? null,
    phoneVerified: !!u.phoneNumberVerified && !!u.phoneNumber,
    locale: u.locale === "km" ? "km" : "en",
  };
}

// Pages: send people to sign-in and back again
export async function requireViewer(backTo: string): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect(`/sign-in?next=${encodeURIComponent(backTo)}`);
  if (viewer.role === "user" && (await getSession())?.user.banned) redirect("/banned");
  return viewer;
}
