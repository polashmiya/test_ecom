'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storageKey } from '@/lib/utils/storage';

interface LastListingState {
  /** Last item list URL per business unit, for "← Back to products" (S7). */
  hrefByBusinessUnit: Record<number, string>;
  remember: (businessUnitId: number, href: string) => void;
}

export const useLastListing = create<LastListingState>()(
  persist(
    (set) => ({
      hrefByBusinessUnit: {},
      remember: (businessUnitId, href) =>
        set((state) =>
          state.hrefByBusinessUnit[businessUnitId] === href
            ? state
            : { hrefByBusinessUnit: { ...state.hrefByBusinessUnit, [businessUnitId]: href } },
        ),
    }),
    { name: storageKey('last-listing'), storage: createJSONStorage(() => sessionStorage) },
  ),
);
