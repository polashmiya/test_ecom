'use client';

import { create } from 'zustand';
import { defaultThemeId, isThemeId, type ThemeId } from './presets';
import type { ColorMode, ColorModePreference } from './tokens';
import { themeStorageKeys } from './theme-script';

interface ThemeState {
  themeId: ThemeId;
  modePreference: ColorModePreference;
  /** The mode actually applied (system resolved). */
  mode: ColorMode;
  setTheme: (id: ThemeId) => void;
  setModePreference: (preference: ColorModePreference) => void;
  /** Re-resolve `system` after the OS setting changes. */
  syncSystemMode: () => void;
}

const isBrowser = typeof window !== 'undefined';

function systemMode(): ColorMode {
  return isBrowser && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable (private mode): the choice lasts for this page only */
  }
}

function initialState(): Pick<ThemeState, 'themeId' | 'modePreference' | 'mode'> {
  if (!isBrowser) return { themeId: defaultThemeId, modePreference: 'system', mode: 'light' };
  const savedTheme = readStorage(themeStorageKeys.theme);
  const savedMode = readStorage(themeStorageKeys.mode);
  const modePreference: ColorModePreference = savedMode === 'light' || savedMode === 'dark' ? savedMode : 'system';
  return {
    themeId: isThemeId(savedTheme) ? savedTheme : defaultThemeId,
    modePreference,
    mode: modePreference === 'system' ? systemMode() : modePreference,
  };
}

function apply(themeId: ThemeId, mode: ColorMode) {
  const root = document.documentElement;
  root.setAttribute('data-theme', themeId);
  root.setAttribute('data-mode', mode);
}

/** Theme choice. The DOM attributes are first set by the inline theme script; this store keeps them in step. */
export const useThemeStore = create<ThemeState>()((set, get) => ({
  ...initialState(),
  setTheme: (themeId) => {
    writeStorage(themeStorageKeys.theme, themeId);
    apply(themeId, get().mode);
    set({ themeId });
  },
  setModePreference: (modePreference) => {
    const mode = modePreference === 'system' ? systemMode() : modePreference;
    writeStorage(themeStorageKeys.mode, modePreference);
    apply(get().themeId, mode);
    set({ modePreference, mode });
  },
  syncSystemMode: () => {
    const { modePreference, themeId } = get();
    if (modePreference !== 'system') return;
    const mode = systemMode();
    apply(themeId, mode);
    set({ mode });
  },
}));
