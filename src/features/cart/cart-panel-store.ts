'use client';

import { create } from 'zustand';

interface CartPanelState {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

/** The cart drawer, opened from the header, the phone tab bar, "Buy now" or the "Added to cart" message. */
export const useCartPanel = create<CartPanelState>()((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}));
