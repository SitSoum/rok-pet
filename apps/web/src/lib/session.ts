import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

// Server-side checks. Hiding a menu item protects nothing; every page and route checks here.

// =========================
// GET SESSION
// =========================
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

// =========================
// REQUIRE
// =========================
export async function requireUser(backTo = "/") {
  const session = await getSession();
  if (!session) redirect(`/sign-in?next=${encodeURIComponent(backTo)}`);
  return session;
}

export async function requireStaff() {
  const session = await requireUser("/admin");
  const role = session.user.role ?? "user";
  if (role !== "staff" && role !== "admin") redirect("/");
  return session;
}
