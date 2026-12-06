"use client";

import { useState } from "react";
import { alertError } from "@/lib/alert";
import { api } from "@/lib/api";

// "012 *** 678" until Show is pressed. Every press is logged (FR-24).
export function ShowPhone({ userId, masked }: { userId: string; masked: string | null }) {
  const [phone, setPhone] = useState<string | null>(null);
  if (!masked) return <span className="text-muted-foreground">No phone</span>;
  const show = async () => {
    try {
      setPhone((await api<{ phone: string }>(`/api/admin/users/${userId}/phone`, { method: "POST" })).phone);
    } catch {
      alertError("Could not show the number.");
    }
  };
  return (
    <span className="inline-flex items-center gap-2 font-mono">
      {phone ?? masked}
      {!phone && (
        <button type="button" onClick={show} className="font-sans text-xs font-semibold text-primary underline-offset-2 hover:underline">
          Show
        </button>
      )}
    </span>
  );
}
