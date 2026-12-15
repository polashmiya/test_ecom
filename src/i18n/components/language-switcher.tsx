'use client';

import { Languages } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { localeNames, locales } from '../config';
import { useI18n } from '../i18n-provider';
import { useLocaleStore } from '../locale-store';

/** Header pill that switches to the next language (English ⇄ বাংলা). */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, t } = useI18n();
  const setLocale = useLocaleStore((state) => state.setLocale);
  const next = locales[(locales.indexOf(locale) + 1) % locales.length];
  if (locales.length < 2) return null;

  return (
    <button
      type="button"
      onClick={() => setLocale(next)}
      lang={next}
      aria-label={`${t('header.language')}: ${localeNames[next]}`}
      className={cn(
        'inline-flex h-10 shrink-0 items-center gap-1.5 rounded-control border border-border bg-surface px-3.5 text-[13px] font-semibold transition-colors hover:border-primary/40 hover:text-primary',
        className,
      )}
    >
      <Languages className="size-4 text-muted-foreground" />
      <span>{localeNames[next]}</span>
    </button>
  );
}
