'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storageKey } from '@/lib/utils/storage';
import { defaultLocale, isLocale, type Locale } from './config';

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

/** The customer's language, remembered in localStorage. */
export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: defaultLocale,
      setLocale: (locale) => set({ locale }),
    }),
    {
      name: storageKey('locale'),
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (state) => ({ locale: state.locale }),
      // a language that was removed from config falls back to the default
      merge: (saved, current) => {
        const locale = (saved as Partial<LocaleState> | undefined)?.locale;
        return { ...current, locale: isLocale(locale) ? locale : current.locale };
      },
    },
  ),
);
