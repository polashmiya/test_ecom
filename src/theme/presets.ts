import type { ColorTokens } from './tokens';

/**
 * Colour themes the customer can pick in the header.
 *
 * Add a theme: append an entry. Change the default: edit `defaultThemeId`.
 * Each preset overrides only the tokens it changes; the rest come from
 * baseTokens in tokens.ts (the Emerald palette).
 */
export interface ThemePreset {
  id: string;
  label: string;
  light: Partial<ColorTokens>;
  dark: Partial<ColorTokens>;
}

export const themePresets = [
  {
    id: 'emerald',
    label: 'Emerald',
    light: {},
    dark: {},
  },
  {
    // Black and champagne gold: the most "luxury" look.
    id: 'noir',
    label: 'Noir & Gold',
    light: {
      background: '#f7f5f0',
      surfaceMuted: '#f0ede6',
      border: '#e6e1d7',
      foreground: '#17150f',
      mutedForeground: '#6f695e',
      primary: '#1b1914',
      primaryHover: '#34302a',
      primaryForeground: '#fbf8f1',
      primarySoft: '#efe9dc',
      accent: '#b98a3c',
      accentForeground: '#1a1206',
      brandDeep: '#0e0d0a',
      price: '#17150f',
      ring: '#b98a3c',
    },
    dark: {
      background: '#0b0a08',
      surface: '#14120f',
      surfaceMuted: '#1d1a15',
      border: '#2c2820',
      foreground: '#f2ede3',
      mutedForeground: '#a59d8e',
      primary: '#dcb46b',
      primaryHover: '#e8c787',
      primaryForeground: '#17120a',
      primarySoft: '#2a2416',
      accent: '#dcb46b',
      accentForeground: '#17120a',
      brandDeep: '#16130d',
      price: '#e8c787',
      ring: '#dcb46b',
    },
  },
  {
    // Colours of the current Prince Bazar shop: brick red, gold, deep brown.
    id: 'heritage',
    label: 'Heritage Red',
    light: {
      background: '#f9f6f2',
      surfaceMuted: '#f3efe9',
      border: '#e8e2da',
      foreground: '#1f1d24',
      mutedForeground: '#6b6875',
      primary: '#c8442a',
      primaryHover: '#a8361f',
      primarySoft: '#fae2db',
      accent: '#f5b21a',
      accentForeground: '#2a1410',
      brandDeep: '#4a170e',
      price: '#c8442a',
      ring: '#f5b21a',
    },
    dark: {
      background: '#131112',
      surface: '#1c191a',
      surfaceMuted: '#272223',
      border: '#352e2f',
      foreground: '#f0ecec',
      mutedForeground: '#aba1a2',
      primary: '#e8795d',
      primaryHover: '#f09178',
      primaryForeground: '#1a0d0a',
      primarySoft: '#3a201a',
      accent: '#f5c04a',
      brandDeep: '#36110a',
      price: '#f08a70',
    },
  },
  {
    // Colours of the prototype: royal indigo and gold.
    id: 'indigo',
    label: 'Royal Indigo',
    light: {
      background: '#f6f5fa',
      surfaceMuted: '#efedf6',
      border: '#e3e1ee',
      foreground: '#1c1b2e',
      mutedForeground: '#6b6a80',
      primary: '#2b2466',
      primaryHover: '#221c52',
      primarySoft: '#e9e7f6',
      accent: '#c58a1d',
      accentForeground: '#1c1b2e',
      brandDeep: '#17133d',
      price: '#b4232a',
      ring: '#c58a1d',
    },
    dark: {
      background: '#100f1a',
      surface: '#1a1928',
      surfaceMuted: '#242336',
      border: '#312f48',
      foreground: '#ece9fa',
      mutedForeground: '#9c9ab5',
      primary: '#9d93ff',
      primaryHover: '#b3abff',
      primaryForeground: '#14131f',
      primarySoft: '#2a2752',
      accent: '#e2b04a',
      accentForeground: '#14131f',
      brandDeep: '#1d1a3d',
      price: '#ff8a80',
      ring: '#e2b04a',
    },
  },
  {
    id: 'ocean',
    label: 'Ocean Blue',
    light: {
      background: '#f4f7fb',
      surfaceMuted: '#edf2f8',
      border: '#dfe6ef',
      primary: '#1d5fbf',
      primaryHover: '#174c99',
      primarySoft: '#e4edfb',
      accent: '#f59e0b',
      accentForeground: '#2a1a02',
      brandDeep: '#0d2a55',
      price: '#174c99',
      ring: '#f59e0b',
    },
    dark: {
      background: '#0b1018',
      surface: '#131a25',
      surfaceMuted: '#1b2432',
      border: '#263244',
      primary: '#6ea8ff',
      primaryHover: '#8fbcff',
      primaryForeground: '#06142b',
      primarySoft: '#13243f',
      accent: '#fbbf24',
      brandDeep: '#0c1d38',
      price: '#8fbcff',
      ring: '#fbbf24',
    },
  },
] as const satisfies readonly ThemePreset[];

export type ThemeId = (typeof themePresets)[number]['id'];

export const defaultThemeId: ThemeId = 'emerald';

export function isThemeId(value: unknown): value is ThemeId {
  return themePresets.some((preset) => preset.id === value);
}
