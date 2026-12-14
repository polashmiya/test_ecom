'use client';

import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';

/** "In stock" / "Out of stock" only: the API never gives a quantity (guide 0.2 rule 6). */
export function StockStatus({ inStock, className }: { inStock: boolean; className?: string }) {
  const t = useT();
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-semibold',
        inStock ? 'text-success' : 'text-danger',
        className,
      )}
    >
      <span aria-hidden className="relative flex size-2">
        {inStock && (
          <span className="absolute inset-0 animate-ping rounded-pill bg-success/40 [animation-duration:2.4s]" />
        )}
        <span className={cn('relative size-2 rounded-pill', inStock ? 'bg-success' : 'bg-danger')} />
      </span>
      {inStock ? t('product.inStock') : t('product.outOfStock')}
    </span>
  );
}
