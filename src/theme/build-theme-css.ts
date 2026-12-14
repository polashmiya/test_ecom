import { baseTokens, cssVarName, type ColorMode, type ColorTokens } from './tokens';
import { defaultThemeId, themePresets } from './presets';

function declarations(tokens: ColorTokens): string {
  return (Object.keys(tokens) as (keyof ColorTokens)[]).map((key) => `${cssVarName(key)}:${tokens[key]};`).join('');
}

function resolve(presetId: string, mode: ColorMode): ColorTokens {
  const preset = themePresets.find((p) => p.id === presetId) ?? themePresets[0];
  return { ...baseTokens[mode], ...preset[mode] };
}

/**
 * CSS for every preset in both modes. <html> always carries `data-theme` and
 * `data-mode` (set before paint by the theme script), so each rule is a full,
 * self-contained token set and rules never fight over specificity.
 */
export function buildThemeCss(): string {
  const fallback = `:root{${declarations(resolve(defaultThemeId, 'light'))}color-scheme:light;}`;
  const rules = themePresets.flatMap((preset) =>
    (['light', 'dark'] as const).map(
      (mode) =>
        `:root[data-theme="${preset.id}"][data-mode="${mode}"]{${declarations(resolve(preset.id, mode))}color-scheme:${mode};}`,
    ),
  );
  return [fallback, ...rules].join('\n');
}

/** Swatch colours for the theme switcher. */
export function presetSwatch(presetId: string, mode: ColorMode) {
  const tokens = resolve(presetId, mode);
  return { primary: tokens.primary, accent: tokens.accent, surface: tokens.surface };
}
