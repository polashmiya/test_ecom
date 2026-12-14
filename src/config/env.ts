/**
 * Environment configuration: the only place that reads process.env.
 * NEXT_PUBLIC_* values are inlined into the browser bundle at build time,
 * so a change needs a rebuild (or a dev-server restart).
 */

function withoutTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

const apiBaseUrl = withoutTrailingSlash(process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ?? '');

if (!apiBaseUrl) {
  throw new Error('NEXT_PUBLIC_API_BASE_URL is not set. Add it to .env or .env.local.');
}

export const env = {
  /** Backend origin, e.g. https://ecom.redixsolution.com */
  apiBaseUrl,
  /** Domain to resolve the site with instead of the browser hostname (dev / preview hosts). */
  domainOverride: process.env.NEXT_PUBLIC_DOMAIN_OVERRIDE?.trim() ?? '',
  isDev: process.env.NODE_ENV === 'development',
} as const;
