'use client';

import { useI18n } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';

/** Regular price in taka (`Price`). There is no old price yet (guide 0.2 rule 7). */
export function Price({ value, unit, className }: { value: number; unit?: string | null; className?: string }) {
  const { formatPrice, t } = useI18n();
  return (
    <span className={cn('inline-flex flex-wrap items-baseline gap-x-1.5', className)}>
      <span className="font-bold tracking-tight text-price tabular-nums">{formatPrice(value)}</span>
      {unit && <span className="text-xs font-medium text-muted-foreground">{t('product.perUnit', { unit })}</span>}
    </span>
  );
}
