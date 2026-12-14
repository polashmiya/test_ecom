/**
 * Colour tokens of the storefront. Every colour in the UI is one of these,
 * used through Tailwind classes such as `bg-primary`, `text-muted-foreground`
 * or `border-border` (mapped in src/app/globals.css).
 *
 * To restyle the whole site, change the values in presets.ts. Components never
 * use raw colour values.
 */
export interface ColorTokens {
  /** Page background. */
  background: string;
  /** Cards, panels, header. */
  surface: string;
  /** Subtle fills: hovers, image wells, inputs. */
  surfaceMuted: string;
  /** Main text. */
  foreground: string;
  /** Secondary text. */
  mutedForeground: string;
  /** Hairlines and outlines. */
  border: string;

  /** Brand colour: main buttons, links, active states. */
  primary: string;
  primaryHover: string;
  /** Text / icons on top of `primary`. */
  primaryForeground: string;
  /** Tinted background that pairs with `primary` (chips, selected rows). */
  primarySoft: string;

  /** Highlight colour: prices, badges, underlines. */
  accent: string;
  /** Text on top of `accent`. */
  accentForeground: string;

  /** Deep brand shade: header band, gradients (banners, top bar). */
  brandDeep: string;

  /** Product prices. */
  price: string;

  success: string;
  successSoft: string;
  danger: string;
  dangerSoft: string;

  /** Focus ring. */
  ring: string;
}

export type ColorMode = 'light' | 'dark';
export type ColorModePreference = ColorMode | 'system';

/**
 * Default palette ("Emerald"): deep emerald brand, warm gold highlight,
 * cool slate neutrals. Presets in presets.ts override only what they change.
 */
export const baseTokens: Record<ColorMode, ColorTokens> = {
  light: {
    background: '#f6f7f9',
    surface: '#ffffff',
    surfaceMuted: '#f1f4f3',
    foreground: '#0f172a',
    mutedForeground: '#64748b',
    border: '#e4e8ec',
    primary: '#0b7a55',
    primaryHover: '#086244',
    primaryForeground: '#ffffff',
    primarySoft: '#e6f4ee',
    accent: '#e9a21a',
    accentForeground: '#231703',
    brandDeep: '#063f2e',
    price: '#d6352b',
    success: '#15803d',
    successSoft: '#e7f6ec',
    danger: '#c62828',
    dangerSoft: '#fdecea',
    ring: '#e9a21a',
  },
  dark: {
    background: '#0c1110',
    surface: '#141b19',
    surfaceMuted: '#1c2522',
    foreground: '#e8eeec',
    mutedForeground: '#93a29d',
    border: '#26322e',
    primary: '#34c48f',
    primaryHover: '#5cd3a8',
    primaryForeground: '#03140d',
    primarySoft: '#11291f',
    accent: '#f2b84b',
    accentForeground: '#1d1303',
    brandDeep: '#0a2a20',
    price: '#ff7a6e',
    success: '#4cc38a',
    successSoft: '#123222',
    danger: '#ff8a80',
    dangerSoft: '#3a1917',
    ring: '#f2b84b',
  },
};

/** CSS custom property name of a token, e.g. primarySoft -> --sf-primary-soft */
export function cssVarName(token: keyof ColorTokens): string {
  return `--sf-${token.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
}
