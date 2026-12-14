'use client';

import { create } from 'zustand';

interface BranchDialogState {
  /** Business unit whose branches are being chosen; null = closed. */
  businessUnitId: number | null;
  /** Where to go after a branch is chosen. */
  nextHref: string | null;
  open: (businessUnitId: number, nextHref?: string) => void;
  close: () => void;
}

/** The branch picker opened from the concern list, the concern tabs or "Change branch". */
export const useBranchDialog = create<BranchDialogState>()((set) => ({
  businessUnitId: null,
  nextHref: null,
  open: (businessUnitId, nextHref) => set({ businessUnitId, nextHref: nextHref ?? null }),
  close: () => set({ businessUnitId: null, nextHref: null }),
}));
