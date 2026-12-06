import { storage } from "@rokpet/clients/storage";

// GET /api/files/photos/<uuid>.webp: photos kept in the local folder (until R2 is set up)
export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  if (!/^photos\/[0-9a-f-]{36}\.webp$/.test(key)) return new Response("Not found", { status: 404 });

  const bytes = await (await storage()).get(key);
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(bytes), {
    headers: { "content-type": "image/webp", "cache-control": "public, max-age=31536000, immutable" },
  });
}
