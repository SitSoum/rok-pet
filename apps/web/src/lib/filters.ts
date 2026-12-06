import { listFilters, type ListFilters } from "@rokpet/core/posts/post.rules";

// The search filters live in the URL, so a search can be shared, saved and reloaded.

export function readFilters(params: Record<string, string | string[] | undefined>): ListFilters {
  const flat = Object.fromEntries(Object.entries(params).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]).filter(([, v]) => v));
  const parsed = listFilters.safeParse(flat);
  return parsed.success ? parsed.data : listFilters.parse({});
}

// Builds "/search?kind=lost&petType=dog" with only the set values (page always reset)
export function filtersHref(base: string, filters: Partial<ListFilters>, change: Partial<ListFilters> = {}): string {
  const merged: Record<string, unknown> = { ...filters, ...change };
  delete merged.page;
  if (merged.sort === "nearest") delete merged.sort;
  const qs = new URLSearchParams(
    Object.entries(merged)
      .filter(([, v]) => v !== undefined && v !== null && v !== "")
      .map(([k, v]) => [k, String(v)]),
  ).toString();
  return qs ? `${base}?${qs}` : base;
}

export const hasFilters = (f: ListFilters) => !!(f.kind || f.petType || f.sex || f.colour || f.withinKm || f.since || f.q);
