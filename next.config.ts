import type { NextConfig } from "next";

/** Fichiers de public/ : gardés 7 jours, puis resservis le temps de revalider (30 jours). */
const STATIC_CACHE = "public, max-age=604800, stale-while-revalidate=2592000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Pas de source maps envoyées au navigateur en production.
  productionBrowserSourceMaps: false,
  images: {
    // AVIF d'abord (plus léger), WebP sinon.
    formats: ["image/avif", "image/webp"],
    // Les images optimisées restent 31 jours en cache.
    minimumCacheTTL: 2678400,
  },
  async headers() {
    return ["/images/:path*", "/textures/:path*"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: STATIC_CACHE }],
    }));
  },
  partialPrefetching: true,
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
