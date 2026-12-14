import { sessionJson, storageKey } from '@/lib/utils/storage';
import type { Popup } from '@/features/site/types';

/**
 * S8 rules:
 *  - FrequencyTypeID 1 (once per visit): once per browser session. The shown
 *    BannerID + VersionNo are kept in sessionStorage; a higher VersionNo (the
 *    admin changed the pop-up) shows it again in the same session.
 *  - FrequencyTypeID 2 (every time the page opens): every time a page that
 *    carries it opens: the group home, or a business unit's pages on entry.
 */
type SeenVersions = Record<string, number>;

const SEEN_KEY = storageKey('popup.seen');

export function shouldShowPopup(popup: Popup): boolean {
  if (popup.FrequencyTypeID !== 1) return true;
  const seen = sessionJson.get<SeenVersions>(SEEN_KEY) ?? {};
  const seenVersion = seen[popup.BannerID];
  return seenVersion === undefined || popup.VersionNo > seenVersion;
}

export function markPopupShown(popup: Popup) {
  if (popup.FrequencyTypeID !== 1) return;
  const seen = sessionJson.get<SeenVersions>(SEEN_KEY) ?? {};
  sessionJson.set(SEEN_KEY, { ...seen, [popup.BannerID]: popup.VersionNo });
}
