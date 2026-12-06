"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, ApiError } from "@/lib/api";

// =========================
// REASON DIALOG
// =========================
// Hide, restore, dismiss, ban, unban: each asks why, and the reason goes in the audit log.
export function ReasonDialog({
  label,
  title,
  description,
  endpoint,
  confirm,
  variant = "default",
  reasonRequired = true,
}: {
  label: string;
  title: string;
  description: string;
  endpoint: string;
  confirm: string;
  variant?: "default" | "destructive" | "outline";
  reasonRequired?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const tooShort = reasonRequired && reason.trim().length < 3;

  const submit = async () => {
    setBusy(true);
    try {
      await api(endpoint, { method: "POST", json: { reason: reason.trim() || undefined } });
      toast.success("Done. It's in the audit log.");
      setOpen(false);
      setReason("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof ApiError ? `Could not do that (${err.code}).` : "Could not do that.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} size="sm">
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label htmlFor="reason">Reason{reasonRequired ? "" : " (optional)"}</Label>
          <Textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} rows={3} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant={variant === "outline" ? "default" : variant} disabled={busy || tooShort} onClick={submit}>
            {confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
