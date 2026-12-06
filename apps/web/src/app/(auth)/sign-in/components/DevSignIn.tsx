"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { TextField } from "@/components/form/TextField";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

// =========================
// DEVELOPER SIGN-IN
// =========================
// Local test accounts only (DEV_LOGIN=on). The server turns it off in production.
// English only on purpose: no real user ever sees it.
export function DevSignIn({ backTo }: { backTo: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const go = async (mode: "in" | "up") => {
    setMessage("");
    const res =
      mode === "in"
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({ email, password, name: email.split("@")[0] ?? "Tester" });
    if (res.error) return setMessage(res.error.message ?? "Failed");
    router.push(backTo);
    router.refresh();
  };

  return (
    <section className="mt-8 space-y-2 rounded-xl border border-dashed border-input p-4">
      <p className="text-xs font-semibold uppercase text-muted-foreground">Developer sign-in (local only)</p>
      <TextField id="dev-email" label="Email" type="email" placeholder="tester@rokpet.test" value={email} onChange={(e) => setEmail(e.target.value)} />
      <TextField id="dev-password" label="Password (8+)" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" className="h-11" onClick={() => go("in")}>
          Sign in
        </Button>
        <Button variant="outline" className="h-11" onClick={() => go("up")}>
          Create test account
        </Button>
      </div>
      {message && <p className="text-sm text-destructive">{message}</p>}
    </section>
  );
}
