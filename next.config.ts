import type { NextConfig } from "next";

/**
 * FABRO_STATIC_EXPORT=1 builds the marketing site as plain files for GitHub
 * Pages (see scripts/prepare-pages.mjs and .github/workflows/pages.yml).
 * The full app (auth, panel, AI) needs a server and is not part of that build.
 */
const staticExport = process.env.FABRO_STATIC_EXPORT === "1";
const basePath = process.env.FABRO_BASE_PATH || undefined;

// Cache Components is off on purpose for v0.1: almost every /panel route is
// per-user and per-request. Revisit when the panel gets cacheable islands
// (see node_modules/next/dist/docs/app/guides/authentication-with-cache-components.md).
const nextConfig: NextConfig = {
  ...(staticExport
    ? { output: "export" as const, basePath, trailingSlash: true, images: { unoptimized: true } }
    : {}),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
