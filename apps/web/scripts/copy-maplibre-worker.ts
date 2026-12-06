// MapLibre 6 runs its tile work in a separate worker file that the bundler does not serve.
// Copy it to public/maplibre/ before dev and build (MapView points setWorkerUrl at it).
import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const from = path.join(path.dirname(require.resolve("maplibre-gl/package.json")), "dist", "maplibre-gl-worker.mjs");
const to = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "maplibre", "maplibre-gl-worker.mjs");

await mkdir(path.dirname(to), { recursive: true });
await copyFile(from, to);
console.log("[maplibre] worker copied to public/maplibre/");
