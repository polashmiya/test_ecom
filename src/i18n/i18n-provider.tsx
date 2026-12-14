'use client';

import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { storeConfig } from '@/config/store';
import { dictionaries, numberLocales, type Locale } from './config';
import { useLocaleStore } from './locale-store';
import { translate, type MessageKey, type MessageVars } from './translate';

interface I18nValue {
  locale: Locale;
  t: (key: MessageKey, vars?: MessageVars) => string;
  /** Formats a number in the current language (2 decimals at most). */
  formatNumber: (value: number) => string;
  /** Formats a taka amount as shown in the mockup: ৳420, ৳1,980.50 */
  formatPrice: (value: number) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

/** Language from the `locale` prop, else the customer's saved choice (header switcher). */
export function I18nProvider({ locale: localeProp, children }: { locale?: Locale; children: ReactNode }) {
  const savedLocale = useLocaleStore((state) => state.locale);
  const locale = localeProp ?? savedLocale;

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo<I18nValue>(() => {
    const messages = dictionaries[locale];
    const numberFormat = new Intl.NumberFormat(numberLocales[locale], { maximumFractionDigits: 2 });
    return {
      locale,
      t: (key, vars) => translate(messages, key, vars),
      formatNumber: (value) => numberFormat.format(value),
      formatPrice: (value) => `${storeConfig.currencySymbol}${numberFormat.format(value)}`,
    };
  }, [locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside <I18nProvider>.');
  return value;
}

/** Shorthand for components that only need text. */
export function useT() {
  return useI18n().t;
}
