import { storeGet } from '@/lib/api/client';
import type { Popup, Site } from './types';

/** 3.1 — domain → account, business units, branches and the group home. */
export function fetchSiteByDomain(domain: string, signal?: AbortSignal) {
  return storeGet<Site>('/site/by-domain', { domain }, { signal });
}

/** 3.2 — pop-up of a business unit page (`null` when none applies). */
export function fetchPopup(params: { accountId: number; businessUnitId: number }, signal?: AbortSignal) {
  return storeGet<Popup | null>('/site/popup', params, { signal });
}
