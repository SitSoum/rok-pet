import { formatLocalTagged } from "@rokpet/core/shared/time";

// Thin route: proves the web app can use @rokpet/core
export function GET() {
  return Response.json({ ok: true, time: formatLocalTagged(new Date()) });
}
