'use client';

import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';

/** "In stock" / "Out of stock" only: the API never gives a quantity (guide 0.2 rule 6). */
export function StockStatus({ inStock, className }: { inStock: boolean; className?: string }) {
  const t = useT();
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium',
        inStock ? 'text-success' : 'text-danger',
        className,
      )}
    >
      <span aria-hidden className={cn('size-1.5 rounded-pill', inStock ? 'bg-success' : 'bg-danger')} />
      {inStock ? t('product.inStock') : t('product.outOfStock')}
    </span>
  );
}
