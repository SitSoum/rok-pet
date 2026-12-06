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

// =========================
// UPLOAD WITH PROGRESS
// =========================
// fetch cannot tell how much of an upload has gone, so this one uses XMLHttpRequest.
// onProgress gets 0 to 1. abort() stops it; the promise then rejects with ApiError("cancelled").
export function uploadWithProgress<T = unknown>(path: string, body: FormData, onProgress: (share: number) => void) {
  const xhr = new XMLHttpRequest();
  const done = new Promise<T>((resolve, reject) => {
    xhr.open("POST", path);
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      const res = xhr.response ?? {};
      if (xhr.status >= 200 && xhr.status < 300) resolve(res as T);
      else reject(new ApiError(res?.error?.code ?? "server_error", xhr.status, res?.error?.fields ?? {}));
    };
    xhr.onerror = () => reject(new ApiError("network", 0));
    xhr.onabort = () => reject(new ApiError("cancelled", 0));
    xhr.send(body);
  });
  return { done, abort: () => xhr.abort() };
}
