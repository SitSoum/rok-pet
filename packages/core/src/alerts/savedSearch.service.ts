import { AppError, forbidden, notFound } from '../shared/errors';
import { SAVED_SEARCH_ACTIVE_DAYS, SAVED_SEARCH_MAX_PER_EMAIL } from '../shared/rules';
import { appUrl, type Viewer } from '../shared/viewer';
import { queueEmail, type Locale } from './emails';
import type { SavedFilters, SavedSearchInput } from './savedSearch.rules';
import {
  countActiveForEmail,
  deleteSavedSearchRow,
  findByStopToken,
  findSavedSearch,
  insertSavedSearch,
  listDue,
  listForUser,
  newPostsFor,
  updateSavedSearch,
} from './savedSearch.repo';

// =========================
// SAVE (FR-19)
// =========================
// Signed-in people use their account email; visitors type one. A search with a radius keeps
// its centre as a point. Alerts stop on their own after 30 days (FR-20).
export async function createSavedSearch(viewer: Viewer | null, input: SavedSearchInput, locale: Locale): Promise<string> {
  const email = viewer?.email ?? input.email;
  if (!email) throw new AppError('email_required');
  if ((await countActiveForEmail(email)) >= SAVED_SEARCH_MAX_PER_EMAIL) throw new AppError('too_many_saved');

  const { lat, lng, withinKm, ...rest } = input.filters;
  const hasPoint = withinKm != null && lat != null && lng != null;
  return insertSavedSearch({
    userId: viewer?.id ?? null,
    email,
    locale: viewer?.locale ?? locale,
    filters: { ...rest, ...(input.fingerprint ? { photoModel: input.fingerprint.model } : {}) },
    embedding: input.fingerprint?.vector ?? null,
    point: hasPoint ? { x: lng, y: lat } : null,
    radiusKm: hasPoint ? withinKm : null,
    activeUntil: new Date(Date.now() + SAVED_SEARCH_ACTIVE_DAYS * 86_400_000),
  });
}

// =========================
// MY SAVED SEARCHES
// =========================
export type SavedSearchView = {
  id: string;
  filters: SavedFilters;
  withinKm: number | null;
  byPhoto: boolean;
  alertsOn: boolean;
  active: boolean;
  activeUntil: string;
  lastEmailedAt: string | null;
};

export async function listMySavedSearches(viewer: Viewer): Promise<SavedSearchView[]> {
  const rows = await listForUser(viewer.id);
  return rows.map((r) => {
    const { photoModel: _model, ...filters } = r.filters as SavedFilters & { photoModel?: string };
    return {
      id: r.id,
      filters,
      withinKm: r.radiusKm,
      byPhoto: !!r.embedding,
      alertsOn: r.alertsOn,
      active: r.activeUntil > new Date(),
      activeUntil: r.activeUntil.toISOString(),
      lastEmailedAt: r.lastEmailedAt?.toISOString() ?? null,
    };
  });
}

// Turning alerts back on also restarts the 30 days
export async function setSavedSearchAlerts(viewer: Viewer, id: string, alertsOn: boolean): Promise<void> {
  const row = await mine(viewer, id);
  await updateSavedSearch(row.id, {
    alertsOn,
    ...(alertsOn ? { activeUntil: new Date(Date.now() + SAVED_SEARCH_ACTIVE_DAYS * 86_400_000) } : {}),
  });
}

export async function deleteSavedSearch(viewer: Viewer, id: string): Promise<void> {
  const row = await mine(viewer, id);
  await deleteSavedSearchRow(row.id);
}

// The "stop alerts" link in every email: no sign-in (NFR-7). Opening it twice is fine.
export async function stopAlertsByToken(token: string): Promise<boolean> {
  const row = await findByStopToken(token);
  if (!row) return false;
  if (row.alertsOn) await updateSavedSearch(row.id, { alertsOn: false });
  return true;
}

async function mine(viewer: Viewer, id: string) {
  const row = await findSavedSearch(id);
  if (!row) throw notFound();
  if (row.userId !== viewer.id) throw forbidden();
  return row;
}

// =========================
// JOB: SEND ALERTS (hourly)
// =========================
// One email per search per run, counting posts made since the last email (or since it was saved).
export async function sendSavedSearchAlerts(): Promise<number> {
  let sent = 0;
  for (const search of await listDue()) {
    const since = search.lastEmailedAt ?? search.createdAt;
    const found = await newPostsFor(search, since);
    if (found.length === 0) continue;

    const filters = search.filters as SavedFilters & { photoModel?: string };
    const link = found.length === 1 ? appUrl(`/posts/${found[0]!.id}`) : appUrl(searchPath(filters, search.radiusKm, search.point));
    await queueEmail({
      to: search.email,
      locale: search.locale === 'km' ? 'km' : 'en',
      template: 'savedSearchAlert',
      data: { count: found.length, link, stopLink: appUrl(`/stop/${search.stopToken}`) },
    });
    await updateSavedSearch(search.id, { lastEmailedAt: new Date() });
    sent++;
  }
  return sent;
}

// "/search?kind=found&petType=dog" for the email link (newest first, so new posts lead)
function searchPath(f: SavedFilters, radiusKm: number | null, point: { x: number; y: number } | null): string {
  const params = new URLSearchParams({ sort: 'newest' });
  for (const key of ['kind', 'petType', 'sex', 'colour', 'q'] as const) {
    const v = f[key];
    if (v) params.set(key, String(v));
  }
  if (radiusKm && point) {
    params.set('withinKm', String(radiusKm));
    params.set('lat', String(point.y));
    params.set('lng', String(point.x));
  }
  return `/search?${params}`;
}
