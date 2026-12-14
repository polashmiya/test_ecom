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
  /** Text / icons / glass fills on top of `brandDeep` and banner gradients. */
  onBrand: string;

  /** Background behind product photos (most are shot on white). */
  media: string;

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
 * Default palette ("Emerald"): deep emerald brand, champagne-gold highlight,
 * warm ivory neutrals. Presets in presets.ts override only what they change.
 */
export const baseTokens: Record<ColorMode, ColorTokens> = {
  light: {
    background: '#f8f7f3',
    surface: '#ffffff',
    surfaceMuted: '#f2f1ec',
    foreground: '#121c18',
    mutedForeground: '#68716c',
    border: '#e7e5de',
    primary: '#0c6b4e',
    primaryHover: '#09573f',
    primaryForeground: '#ffffff',
    primarySoft: '#e6f2ec',
    accent: '#c99a3e',
    accentForeground: '#1f1503',
    brandDeep: '#06301f',
    onBrand: '#ffffff',
    media: '#ffffff',
    price: '#0c6b4e',
    success: '#15803d',
    successSoft: '#e7f6ec',
    danger: '#c62828',
    dangerSoft: '#fdecea',
    ring: '#c99a3e',
  },
  dark: {
    background: '#0a0e0c',
    surface: '#121815',
    surfaceMuted: '#1a221e',
    foreground: '#ecf0ec',
    mutedForeground: '#97a39d',
    border: '#24302a',
    primary: '#3ec596',
    primaryHover: '#62d4ab',
    primaryForeground: '#03140d',
    primarySoft: '#112a20',
    accent: '#e2b860',
    accentForeground: '#1d1303',
    brandDeep: '#072419',
    onBrand: '#ffffff',
    media: '#ffffff',
    price: '#6fdcb2',
    success: '#4cc38a',
    successSoft: '#123222',
    danger: '#ff8a80',
    dangerSoft: '#3a1917',
    ring: '#e2b860',
  },
};

/** CSS custom property name of a token, e.g. primarySoft -> --sf-primary-soft */
export function cssVarName(token: keyof ColorTokens): string {
  return `--sf-${token.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
}
