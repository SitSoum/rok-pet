import { db, schema } from '@rokpet/db';
import { asc, eq, ilike, or, sql } from 'drizzle-orm';

const { landmarks } = schema;
const geog = (lat: number, lng: number) => sql`ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography`;

export type LandmarkView = { id: string; nameEn: string; nameKm: string | null; kind: string; lat: number; lng: number; distanceM?: number };

const columns = {
  id: landmarks.id,
  nameEn: landmarks.nameEn,
  nameKm: landmarks.nameKm,
  kind: landmarks.kind,
  lat: sql<number>`ST_Y(${landmarks.point})`,
  lng: sql<number>`ST_X(${landmarks.point})`,
};

// =========================
// NEAREST
// =========================
// "Near Toul Kork market": the closest landmark within 1.5 km of the pin
export async function nearestLandmark(lat: number, lng: number): Promise<LandmarkView | null> {
  const distance = sql<number>`ST_Distance(${landmarks.point}::geography, ${geog(lat, lng)})`;
  const [row] = await db
    .select({ ...columns, distanceM: distance })
    .from(landmarks)
    .where(sql`ST_DWithin(${landmarks.point}::geography, ${geog(lat, lng)}, 1500)`)
    .orderBy(asc(distance))
    .limit(1);
  return row ? { ...row, distanceM: Math.round(Number(row.distanceM)) } : null;
}

// =========================
// SEARCH BY NAME
// =========================
export async function searchLandmarks(q: string): Promise<LandmarkView[]> {
  const like = `%${q.replace(/[%_]/g, '')}%`;
  return db
    .select(columns)
    .from(landmarks)
    .where(or(ilike(landmarks.nameEn, like), ilike(landmarks.nameKm, like)))
    .orderBy(asc(landmarks.nameEn))
    .limit(8);
}

// =========================
// STAFF
// =========================
export async function listLandmarks(): Promise<LandmarkView[]> {
  return db.select(columns).from(landmarks).orderBy(asc(landmarks.nameEn)).limit(500);
}

type LandmarkKind = (typeof schema.landmarkKind.enumValues)[number];
export type LandmarkInput = { nameEn: string; nameKm?: string | null; kind: LandmarkKind; lat: number; lng: number };

export async function saveLandmark(input: LandmarkInput, id?: string): Promise<string> {
  const values = { nameEn: input.nameEn, nameKm: input.nameKm ?? null, kind: input.kind, point: { x: input.lng, y: input.lat } };
  if (id) {
    await db.update(landmarks).set(values).where(eq(landmarks.id, id));
    return id;
  }
  const [row] = await db.insert(landmarks).values(values).returning({ id: landmarks.id });
  return row!.id;
}
