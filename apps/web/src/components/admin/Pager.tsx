import Link from "next/link";

// Older / newer links that keep the other query values
export function Pager({ base, params, page, hasMore }: { base: string; params: Record<string, string | undefined>; page: number; hasMore: boolean }) {
  const href = (p: number) => {
    const qs = new URLSearchParams(Object.entries({ ...params, page: p > 1 ? String(p) : undefined }).filter((e): e is [string, string] => !!e[1]));
    return qs.size ? `${base}?${qs}` : base;
  };
  if (page === 1 && !hasMore) return null;
  return (
    <div className="mt-4 flex justify-end gap-4 text-sm font-medium">
      {page > 1 && <Link href={href(page - 1)} className="text-primary">Newer</Link>}
      {hasMore && <Link href={href(page + 1)} className="text-primary">Older</Link>}
    </div>
  );
}
