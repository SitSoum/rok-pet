import { storage } from "@rokpet/clients/storage";

// GET /api/files/photos/<uuid>.webp: photos kept in the local folder (until R2 is set up)
export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  if (!/^photos\/[0-9a-f-]{36}\.webp$/.test(key)) return new Response("Not found", { status: 404 });

  const bytes = await (await storage()).get(key);
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(bytes), {
    headers: {
      "content-type": "image/webp",
      "cache-control": "public, max-age=31536000, immutable",
      // only ever a picture: no guessing the type, no scripts even if opened on its own
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      "content-disposition": 'inline; filename="photo.webp"',
      "cross-origin-resource-policy": "same-site",
    },
  });
}
