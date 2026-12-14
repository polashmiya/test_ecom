'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storageKey } from '@/lib/utils/storage';

interface AccountChoice {
  /** The business unit the customer shopped last. */
  businessUnitId: number | null;
  /** Chosen branch per business unit. */
  branchByBusinessUnit: Record<number, number>;
}

interface BranchState {
  accounts: Record<number, AccountChoice>;
  setBranch: (accountId: number, businessUnitId: number, branchId: number) => void;
  clearBranch: (accountId: number, businessUnitId: number) => void;
}

/** The customer's business unit + branch, remembered per account (S4). */
export const useBranchStore = create<BranchState>()(
  persist(
    (set) => ({
      accounts: {},
      setBranch: (accountId, businessUnitId, branchId) =>
        set((state) => {
          const current = state.accounts[accountId] ?? { businessUnitId: null, branchByBusinessUnit: {} };
          return {
            accounts: {
              ...state.accounts,
              [accountId]: {
                businessUnitId,
                branchByBusinessUnit: { ...current.branchByBusinessUnit, [businessUnitId]: branchId },
              },
            },
          };
        }),
      clearBranch: (accountId, businessUnitId) =>
        set((state) => {
          const current = state.accounts[accountId];
          if (!current) return state;
          const rest = { ...current.branchByBusinessUnit };
          delete rest[businessUnitId];
          return { accounts: { ...state.accounts, [accountId]: { ...current, branchByBusinessUnit: rest } } };
        }),
    }),
    { name: storageKey('branch'), storage: createJSONStorage(() => localStorage), version: 1 },
  ),
);

export function useSavedBranchId(accountId: number, businessUnitId: number): number | null {
  return useBranchStore((state) => state.accounts[accountId]?.branchByBusinessUnit[businessUnitId] ?? null);
}
