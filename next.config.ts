import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // The storefront renders in the browser: the site is resolved from the
    // browser's domain and the Store API rate-limits per visitor IP, so data
    // must be fetched by the visitor, not by this server. Next.js' instant-
    // navigation validation assumes server-rendered segments, so it only runs
    // for segments that opt in with `export const instant = true`.
    instantInsights: { validationLevel: 'manual-warning' },
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
