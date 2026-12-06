import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// English and Khmer: the language comes from a cookie, not the URL (src/i18n/request.ts)
const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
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
