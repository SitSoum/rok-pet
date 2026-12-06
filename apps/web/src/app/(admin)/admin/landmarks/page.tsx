// (admin)/admin/landmarks/page.tsx
import { getAdminLandmarks } from "@rokpet/core/admin/admin.service";
import { PageHeader } from "@/components/admin/PageHeader";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getViewer } from "@/lib/viewer";
import { LandmarkDialog } from "./components/LandmarkDialog";

// Landmarks behind "Near Toul Kork market" (FR-26): fix names, add the Khmer name, add new ones
export default async function AdminLandmarksPage({ searchParams }: PageProps<"/admin/landmarks">) {
  const { q: raw } = await searchParams;
  const q = typeof raw === "string" && raw.trim() ? raw.trim().slice(0, 60) : undefined;
  const rows = await getAdminLandmarks(await getViewer(), q);

  return (
    <>
      <PageHeader title="Landmarks" subtitle={q ? `Matching "${q}"` : "First 100 by name. Search to find one."}>
        <div className="flex gap-2">
          <form action="/admin/landmarks">
            <Input name="q" defaultValue={q} placeholder="Name in English or Khmer" className="w-72 bg-card" />
          </form>
          <LandmarkDialog />
        </div>
      </PageHeader>
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>English</TableHead>
              <TableHead>Khmer</TableHead>
              <TableHead>Kind</TableHead>
              <TableHead>Where</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((l) => (
              <TableRow key={l.id}>
                <TableCell className="max-w-72 whitespace-normal font-medium">{l.nameEn}</TableCell>
                <TableCell className="max-w-64 whitespace-normal">{l.nameKm ?? <span className="text-muted-foreground">Missing</span>}</TableCell>
                <TableCell className="capitalize">{l.kind}</TableCell>
                <TableCell>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${l.lat}&mlon=${l.lng}#map=18/${l.lat}/${l.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-xs text-primary hover:underline"
                  >
                    {Number(l.lat).toFixed(5)}, {Number(l.lng).toFixed(5)}
                  </a>
                </TableCell>
                <TableCell className="text-right">
                  <LandmarkDialog landmark={{ ...l, lat: Number(l.lat), lng: Number(l.lng) }} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
