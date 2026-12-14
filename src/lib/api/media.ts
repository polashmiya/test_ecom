import { env } from '@/config/env';

/**
 * Store images (`ImageUrl`, `ImageUrls`) are relative to the API host:
 * `/api/store/v1/media/{key}`. Returns an absolute URL, or null for "no image"
 * (the caller shows a placeholder). Guide 0.2 rule 5.
 */
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${env.apiBaseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
}
