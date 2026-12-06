"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { alertError, alertSuccess } from "@/lib/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { SelectField, TextField } from "@/components/form/TextField";
import { api, ApiError } from "@/lib/api";

const KINDS = ["market", "school", "pagoda", "hospital", "park", "other"] as const;
type Landmark = { id: string; nameEn: string; nameKm: string | null; kind: string; lat: number; lng: number };

// =========================
// LANDMARK DIALOG
// =========================
// Add a landmark, or fix one. Coordinates can be pasted from OpenStreetMap ("11.5564, 104.9282").
export function LandmarkDialog({ landmark }: { landmark?: Landmark }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    nameEn: landmark?.nameEn ?? "",
    nameKm: landmark?.nameKm ?? "",
    kind: landmark?.kind ?? "other",
    where: landmark ? `${landmark.lat}, ${landmark.lng}` : "",
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const [lat, lng] = form.where.split(",").map((v) => Number(v.trim()));
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      alertError('Write the place as "latitude, longitude".');
      return;
    }
    setBusy(true);
    try {
      await api(landmark ? `/api/admin/landmarks/${landmark.id}` : "/api/admin/landmarks", {
        method: "POST",
        json: { nameEn: form.nameEn, nameKm: form.nameKm, kind: form.kind, lat, lng },
      });
      alertSuccess("Saved. It's in the audit log.");
      setOpen(false);
      router.refresh();
    } catch (err) {
      alertError(saveError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant={landmark ? "ghost" : "default"}>
          {landmark ? "Edit" : "Add landmark"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={save} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{landmark ? "Fix landmark" : "Add landmark"}</DialogTitle>
          </DialogHeader>
          <TextField id="lm-en" label="English name" required minLength={2} maxLength={80} value={form.nameEn} onChange={set("nameEn")} />
          <TextField id="lm-km" label="Khmer name" maxLength={80} value={form.nameKm} onChange={set("nameKm")} />
          <SelectField id="lm-kind" label="Kind" value={form.kind} onChange={set("kind")} className="capitalize">
            {KINDS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </SelectField>
          <TextField id="lm-where" label="Latitude, longitude" required placeholder="11.5564, 104.9282" value={form.where} onChange={set("where")} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Name the field that is wrong, not all of them
function saveError(err: unknown): string {
  if (!(err instanceof ApiError) || err.code !== "invalid") return "Could not save.";
  if (err.fields.nameEn) return "The English name needs 2 to 80 letters.";
  if (err.fields.nameKm) return "The Khmer name can be 80 letters at most.";
  if (err.fields.lat || err.fields.lng) return "The place must be in Cambodia.";
  return "Check the fields.";
}
