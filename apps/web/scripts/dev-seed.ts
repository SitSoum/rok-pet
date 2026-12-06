// Local test accounts (DEV_LOGIN=on). Never run against a real server: it refuses production.
//   bun --env-file=.env.local scripts/dev-seed.ts
// All three use the test password below; sign in on /sign-in with the developer form.
import { devSetPhoneAndRole } from "@rokpet/core/accounts/user.repo";
import { auth } from "../src/lib/auth";

if (process.env.NODE_ENV === "production" || process.env.DEV_LOGIN !== "on") {
  console.error("dev-seed runs only with DEV_LOGIN=on outside production");
  process.exit(1);
}

const PASSWORD = "rokpet-dev-1234";
const accounts = [
  { email: "owner@rokpet.test", name: "Dara (test owner)", phone: null, role: "user" },
  { email: "finder@rokpet.test", name: "Sopheak (test finder)", phone: "+85597888123", role: "user" },
  { email: "staff@rokpet.test", name: "Mony (test staff)", phone: "+85512000111", role: "admin" },
] as const;

for (const a of accounts) {
  await auth.api.signUpEmail({ body: { email: a.email, password: PASSWORD, name: a.name } }).catch(() => undefined);
  await devSetPhoneAndRole(a.email, a.phone, a.role);
  console.log(`[seed] ${a.email} (${a.role}${a.phone ? ", phone checked" : ""})`);
}
process.exit(0);
