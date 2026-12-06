import { type NextRequest, NextResponse } from "next/server";

// =========================
// SECURITY HEADERS ON EVERY PAGE
// =========================
// A Content Security Policy tells the browser which code may run on our pages. Even if someone
// managed to slip a <script> into a post, the browser would refuse it: only scripts that carry
// this request's random number (nonce) run, and Next adds that number to its own scripts.
//   - scripts: ours only, with the nonce (dev also needs eval for React's error overlay)
//   - styles: ours, plus inline styles (the map and the alert boxes set them on elements)
//   - images: ours, the photo store, map pictures, and data/blob previews of a chosen photo
//   - fetch: ours and the map tiles; the map draws in a blob worker
//   - nobody may put our pages in a frame, and forms only post back to us
// The photo files under /api/files carry their own, stricter policy.
const MAP = "https://tiles.openfreemap.org";

function photoOrigin(): string {
  try {
    return process.env.R2_PUBLIC_URL ? new URL(process.env.R2_PUBLIC_URL).origin : "";
  } catch {
    return "";
  }
}

export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const dev = process.env.NODE_ENV === "development";
  const photos = photoOrigin();

  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${MAP} ${photos}`,
    "font-src 'self' data:",
    `connect-src 'self' ${MAP} ${photos}${dev ? " ws: wss:" : ""}`,
    "worker-src 'self' blob:",
    "child-src blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ]
    .map((d) => d.replace(/\s+/g, " ").trim())
    .join("; ");

  // Next reads the nonce from the request's policy and puts it on its scripts
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("content-security-policy", policy);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  const h = response.headers;
  h.set("content-security-policy", policy);
  h.set("x-content-type-options", "nosniff");
  h.set("x-frame-options", "DENY");
  h.set("referrer-policy", "strict-origin-when-cross-origin");
  // the map asks for location; nothing else may use the camera, microphone or payments
  h.set("permissions-policy", "geolocation=(self), camera=(), microphone=(), payment=(), usb=()");
  if (!dev) h.set("strict-transport-security", "max-age=31536000; includeSubDomains");
  return response;
}

// Pages only: API answers, build files, pictures and prefetches do not need it
export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico|icon|apple-icon|manifest|.*\\.(?:png|jpg|jpeg|webp|svg|ico|txt|xml|json)$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
