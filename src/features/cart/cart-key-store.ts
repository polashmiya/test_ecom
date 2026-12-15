'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storageKey } from '@/lib/utils/storage';

interface CartKeyState {
  keys: Record<number, string>;
  /**
   * Remembers the key of the latest response. A null key is ignored on purpose: the
   * API answers null for a concern without a cart even when the saved key still
   * holds the carts of other concerns, so storing it would lose them.
   */
  remember: (accountId: number, cartKey: string | null) => void;
}

/** The guest cart's only identity (guide 3A). One key serves every concern of the site. */
export const useCartKeyStore = create<CartKeyState>()(
  persist(
    (set) => ({
      keys: {},
      remember: (accountId, cartKey) =>
        set((state) =>
          !cartKey || state.keys[accountId] === cartKey ? state : { keys: { ...state.keys, [accountId]: cartKey } },
        ),
    }),
    { name: storageKey('cart'), storage: createJSONStorage(() => localStorage), version: 1 },
  ),
);

export function useCartKey(accountId: number): string | null {
  return useCartKeyStore((state) => state.keys[accountId] ?? null);
}
