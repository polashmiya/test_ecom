'use client';

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/keys';
import { fetchPopup } from '@/features/site/api';
import { PopupBanner, popupKey } from './popup-banner';

/**
 * Pop-up of a business unit's pages (3.2 site/popup): the unit's own pop-up or
 * an "All pages" one. Mounted in the shop layout, so it covers every page of
 * the unit, not only its home.
 */
export function BusinessUnitPopup({ accountId, businessUnitId }: { accountId: number; businessUnitId: number }) {
  const { data: popup } = useQuery({
    queryKey: queryKeys.popup(accountId, businessUnitId),
    queryFn: ({ signal }) => fetchPopup({ accountId, businessUnitId }, signal),
    staleTime: 5 * 60_000,
  });

  if (!popup) return null;
  return <PopupBanner key={popupKey(popup)} popup={popup} />;
}
