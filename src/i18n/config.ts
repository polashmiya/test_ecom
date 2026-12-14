import { en, type Messages } from './messages/en';

/**
 * The one place to configure languages.
 * Add a language: create messages/<code>.ts (typed as Messages), add it to
 * `dictionaries` and `numberLocales`, and set `defaultLocale` if it should be the default.
 */
export const dictionaries = {
  en,
} satisfies Record<string, Messages>;

export type Locale = keyof typeof dictionaries;

export const defaultLocale: Locale = 'en';

/** Intl locale used to format numbers and prices for each language. */
export const numberLocales: Record<Locale, string> = {
  en: 'en-US',
};
