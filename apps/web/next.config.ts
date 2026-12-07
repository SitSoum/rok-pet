import path from "node:path";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// English and Khmer: the language comes from a cookie, not the URL (src/i18n/request.ts)
const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Docker builds (Dockerfile.web) ask for a standalone server that carries only the files it uses.
  // Traced from the repo root, so the workspace packages come along. Off for builds on Windows.
  ...(process.env.NEXT_OUTPUT === "standalone" && {
    output: "standalone",
    outputFileTracingRoot: path.join(import.meta.dirname, "../.."),
  }),

  // Workspace packages ship TypeScript source, so Next compiles them
  transpilePackages: ["@rokpet/core", "@rokpet/db", "@rokpet/clients"],

  // pg-boss and postgres stay as plain Node packages on the server
  serverExternalPackages: ["pg-boss", "postgres"],

  // Tailwind CSS v4 through Turbopack
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
