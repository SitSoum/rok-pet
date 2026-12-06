// Photo fingerprints: 1,024 numbers per photo from the Go DINOv2 service (POST /v1/embed).
// Without SIMILARITY_URL, development uses a rough stand-in (a 32 x 32 grey thumbnail),
// so matching can be tried before the service runs. Pets that look alike in colour and shape
// still land near each other; it is far weaker than DINOv2.

export const EMBEDDING_MODEL_FAKE = 'thumb-32-grey';

export async function embedImage(bytes: Uint8Array): Promise<{ vector: number[]; model: string }> {
  const url = process.env.SIMILARITY_URL;
  if (url) {
    const res = await fetch(`${url.replace(/\/$/, '')}/v1/embed`, {
      method: 'POST',
      headers: { 'content-type': 'application/octet-stream' },
      body: new Uint8Array(bytes), // a plain copy: fetch wants an ArrayBuffer-backed view
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`similarity service answered ${res.status}`);
    const body = (await res.json()) as { embedding: number[]; model: string };
    return { vector: body.embedding, model: body.model };
  }
  if (process.env.NODE_ENV === 'production') throw new Error('SIMILARITY_URL is not set');

  // 1. shrink to 32 x 32 grey  2. centre and scale to length 1 (cosine distance needs that)
  const sharp = (await import('sharp')).default;
  const raw = await sharp(bytes).resize(32, 32, { fit: 'cover' }).greyscale().raw().toBuffer();
  const values = Array.from(raw, (v) => v / 255);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const centred = values.map((v) => v - mean);
  const length = Math.hypot(...centred) || 1;
  return { vector: centred.map((v) => v / length), model: EMBEDDING_MODEL_FAKE };
}
