import { storeConfig } from '@/config/store';
import { defaultThemeId, themePresets } from './presets';

export const themeStorageKeys = {
  theme: `${storeConfig.storagePrefix}.theme`,
  mode: `${storeConfig.storagePrefix}.mode`,
} as const;

/**
 * Inline script for <head>: applies the saved theme and colour mode to <html>
 * before the first paint, so there is no flash of the default theme.
 * Kept dependency-free because it runs before any bundle loads.
 */
export function buildThemeScript(): string {
  const ids = JSON.stringify(themePresets.map((p) => p.id));
  return `(function(){try{var d=document.documentElement,ids=${ids},t=localStorage.getItem(${JSON.stringify(
    themeStorageKeys.theme,
  )}),m=localStorage.getItem(${JSON.stringify(themeStorageKeys.mode)});if(ids.indexOf(t)<0)t=${JSON.stringify(
    defaultThemeId,
  )};if(m!=="light"&&m!=="dark")m=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.setAttribute("data-theme",t);d.setAttribute("data-mode",m);}catch(e){}})();`;
}
