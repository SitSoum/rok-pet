import { adminClient, inferAdditionalFields, phoneNumberClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "./auth";

// Browser side of Better Auth: signIn, signOut, useSession, phone check
export const authClient = createAuthClient({
  plugins: [adminClient(), phoneNumberClient(), inferAdditionalFields<typeof auth>()],
});
