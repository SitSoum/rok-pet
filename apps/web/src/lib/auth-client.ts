import { adminClient, phoneNumberClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

// Browser side of Better Auth: signIn, signOut, useSession, phone check
export const authClient = createAuthClient({
  plugins: [adminClient(), phoneNumberClient()],
});
