import type { SavedFilters } from "@rokpet/core/alerts/savedSearch.rules";

type T = (key: string, values?: Record<string, string | number>) => string;

// "Lost, dog, brown, 2 km" for a saved search. Takes the root translator.
export function filterWords(f: SavedFilters, t: T, opts: { withinKm?: number | null; byPhoto?: boolean } = {}): string {
  const words = [
    opts.byPhoto ? t("saved.photoSearch") : null,
    f.kind ? t(`search.${f.kind}`) : null,
    f.petType ? t(`pet.${f.petType}`) : null,
    f.sex && f.sex !== "unknown" ? t(`pet.${f.sex}`) : null,
    f.colour ? t(`pet.colours.${f.colour}`) : null,
    (opts.withinKm ?? f.withinKm) ? t("search.km", { n: (opts.withinKm ?? f.withinKm)! }) : null,
    f.q ? `"${f.q}"` : null,
  ].filter((w): w is string => !!w);
  if (words.length === 0) return t("saved.anyPet");
  return words.map((w, i) => (i === 0 ? w : w.toLowerCase())).join(", ");
}
