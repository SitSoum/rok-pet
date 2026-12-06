"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
      toast.error('Write the place as "latitude, longitude".');
      return;
    }
    setBusy(true);
    try {
      await api(landmark ? `/api/admin/landmarks/${landmark.id}` : "/api/admin/landmarks", {
        method: "POST",
        json: { nameEn: form.nameEn, nameKm: form.nameKm, kind: form.kind, lat, lng },
      });
      toast.success("Saved. It's in the audit log.");
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(saveError(err));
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
          <div className="space-y-1.5">
            <Label htmlFor="lm-en">English name</Label>
            <Input id="lm-en" required minLength={2} maxLength={80} value={form.nameEn} onChange={set("nameEn")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lm-km">Khmer name</Label>
            <Input id="lm-km" maxLength={80} value={form.nameKm} onChange={set("nameKm")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lm-kind">Kind</Label>
            <select id="lm-kind" value={form.kind} onChange={set("kind")} className="h-9 w-full rounded-md border bg-transparent px-3 text-sm capitalize">
              {KINDS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lm-where">Latitude, longitude</Label>
            <Input id="lm-where" required placeholder="11.5564, 104.9282" value={form.where} onChange={set("where")} className="font-mono" />
          </div>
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
