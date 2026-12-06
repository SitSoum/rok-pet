import { db, schema } from '@rokpet/db';
import { sql } from 'drizzle-orm';

// =========================
// IMPORT LANDMARKS FROM OPENSTREETMAP
// =========================
// Markets, schools, pagodas, hospitals and parks in Phnom Penh, with their Khmer names.
// Run: bun run places:import   (public Overpass API, no key). Running it again updates names.
const OVERPASS = 'https://overpass-api.de/api/interpreter';
const BOX = '11.45,104.78,11.68,105.00'; // south, west, north, east around Phnom Penh

const QUERY = `[out:json][timeout:90];
(
  nwr["amenity"="marketplace"]["name"](${BOX});
  nwr["amenity"="school"]["name"](${BOX});
  nwr["amenity"="university"]["name"](${BOX});
  nwr["amenity"="place_of_worship"]["religion"="buddhist"]["name"](${BOX});
  nwr["amenity"="hospital"]["name"](${BOX});
  nwr["leisure"="park"]["name"](${BOX});
);
out center tags;`;

type Element = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags: Record<string, string> };
type Kind = (typeof schema.landmarkKind.enumValues)[number];

function kindOf(tags: Record<string, string>): Kind {
  if (tags.amenity === 'marketplace') return 'market';
  if (tags.amenity === 'school' || tags.amenity === 'university') return 'school';
  if (tags.amenity === 'place_of_worship') return 'pagoda';
  if (tags.amenity === 'hospital') return 'hospital';
  if (tags.leisure === 'park') return 'park';
  return 'other';
}

export async function importOsmLandmarks(): Promise<number> {
  // 1. ask Overpass
  const res = await fetch(OVERPASS, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'rokpet-landmark-import' },
    body: new URLSearchParams({ data: QUERY }),
    signal: AbortSignal.timeout(120_000),
  });
  if (!res.ok) throw new Error(`Overpass answered ${res.status}`);
  const { elements } = (await res.json()) as { elements: Element[] };

  // 2. keep the ones with a point and an English (or Latin) name
  const rows = elements
    .map((e) => {
      const lat = e.lat ?? e.center?.lat;
      const lng = e.lon ?? e.center?.lon;
      const nameEn = e.tags['name:en'] ?? (/[a-z]/i.test(e.tags.name ?? '') ? e.tags.name : undefined);
      const nameKm = e.tags['name:km'] ?? (/[\u1780-\u17FF]/.test(e.tags.name ?? '') ? e.tags.name : undefined);
      if (lat == null || lng == null || !nameEn) return null;
      return { osmId: `${e.type}/${e.id}`, nameEn, nameKm: nameKm ?? null, kind: kindOf(e.tags), point: { x: lng, y: lat } };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);

  // 3. insert, or update names of places we already have (matched by osm_id)
  for (const row of rows) {
    const updated = await db
      .update(schema.landmarks)
      .set({ nameEn: row.nameEn, nameKm: row.nameKm, kind: row.kind, point: row.point })
      .where(sql`${schema.landmarks.osmId} = ${row.osmId}`)
      .returning({ id: schema.landmarks.id });
    if (updated.length === 0) await db.insert(schema.landmarks).values(row);
  }
  return rows.length;
}

// bun packages/core/src/places/osm.import.ts
if (import.meta.main) {
  const count = await importOsmLandmarks();
  console.log(`[places] ${count} landmarks imported`);
  process.exit(0);
}
