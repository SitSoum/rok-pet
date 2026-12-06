// Browser side: call our API and turn { error } answers into an ApiError.

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number,
    public readonly fields: Record<string, string> = {},
  ) {
    super(code);
  }
}

export async function api<T = unknown>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, ...rest } = init;
  const res = await fetch(path, {
    ...rest,
    headers: json !== undefined ? { "content-type": "application/json", ...rest.headers } : rest.headers,
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(body?.error?.code ?? "server_error", res.status, body?.error?.fields ?? {});
  }
  return body as T;
}
