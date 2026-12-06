import { ACTION_LABEL, when } from "./format";

type Row = { id: string; action: string; reason: string | null; createdAt: string; staffName: string };

// Short audit list for one post or user
export function LogList({ rows }: { rows: Row[] }) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">None yet.</p>;
  return (
    <ul className="space-y-2.5 text-sm">
      {rows.map((r) => (
        <li key={r.id}>
          <p>
            <span className="font-medium">{ACTION_LABEL[r.action] ?? r.action}</span>
            <span className="text-muted-foreground"> by {r.staffName}</span>
          </p>
          <p className="text-xs text-muted-foreground">{when(r.createdAt)}</p>
          {r.reason && <p className="text-muted-foreground">{r.reason}</p>}
        </li>
      ))}
    </ul>
  );
}
