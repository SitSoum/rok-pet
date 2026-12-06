import { AppError } from "@rokpet/core/shared/errors";
import type { Viewer } from "@rokpet/core/shared/viewer";
import { isStaff } from "@rokpet/core/shared/viewer";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getViewer } from "./viewer";

// Thin API routes: read input, check who is asking, call one service, answer JSON.
// Errors always look like { error: { code, fields? } }; pages translate the code.

type Ctx<P> = { req: Request; params: P; viewer: Viewer | null };
type Access = "public" | "user" | "staff";

// =========================
// WRAPPER
// =========================
export function route<P = Record<string, string>>(access: Access, fn: (ctx: Ctx<P>) => Promise<unknown>) {
  return async (req: Request, context: { params: Promise<P> }) => {
    try {
      const viewer = await getViewer();
      if (access !== "public" && !viewer) return fail("sign_in_required", 401);
      if (access === "staff" && !isStaff(viewer)) return fail("forbidden", 403);

      const result = await fn({ req, params: await context.params, viewer });
      if (result instanceof Response) return result;
      return NextResponse.json(result ?? { ok: true });
    } catch (err) {
      if (err instanceof AppError) return fail(err.code, err.status);
      if (err instanceof z.ZodError) {
        const fields = Object.fromEntries(err.issues.map((i) => [i.path.join("."), i.message]));
        return NextResponse.json({ error: { code: "invalid", fields } }, { status: 422 });
      }
      console.error("[api]", err);
      return fail("server_error", 500);
    }
  };
}

function fail(code: string, status: number) {
  return NextResponse.json({ error: { code } }, { status });
}

// =========================
// INPUT
// =========================
export async function readJson<S extends z.ZodType>(req: Request, schema: S): Promise<z.infer<S>> {
  const body = await req.json().catch(() => ({}));
  return schema.parse(body);
}
