import { bn } from './messages/bn';
import { en, type Messages } from './messages/en';

/**
 * The one place to configure languages.
 * Add a language: create messages/<code>.ts (typed as Messages), add it to
 * `dictionaries`, `numberLocales` and `localeNames`; the header switcher lists it.
 */
export const dictionaries = {
  en,
  bn,
} satisfies Record<string, Messages>;

export type Locale = keyof typeof dictionaries;

export const defaultLocale: Locale = 'en';

/** Intl locale used to format numbers and prices for each language (bn-BD gives ০১২৩ digits). */
export const numberLocales: Record<Locale, string> = {
  en: 'en-US',
  bn: 'bn-BD',
};

/** Each language's name, written in that language (shown in the switcher). */
export const localeNames: Record<Locale, string> = {
  en: 'English',
  bn: 'বাংলা',
};

export const locales = Object.keys(dictionaries) as Locale[];

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && value in dictionaries;
}
