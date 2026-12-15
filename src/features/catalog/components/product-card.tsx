'use client';

import Link from 'next/link';
import { Check, LoaderCircle, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { routes } from '@/config/routes';
import { useI18n } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { ApiImage } from '@/components/ui/api-image';
import { Badge } from '@/components/ui/badge';
import { useAddToCart } from '@/features/cart/use-add-to-cart';
import { useShop } from '@/features/shop/shop-context';
import type { ProductSummary } from '../types';

/** Product card used in home rows, the item list and "You may also like". */
export function ProductCard({ product, className }: { product: ProductSummary; className?: string }) {
  const { t, formatPrice } = useI18n();
  const { businessUnit } = useShop();
  const href = routes.product(businessUnit.BusinessUnitID, product.ItemID);
  const badge = product.IsBestSelling ? t('product.bestSelling') : product.IsFeatured ? t('product.featured') : null;

  return (
    <article className={cn('group relative flex h-full card-hover flex-col overflow-hidden card-surface', className)}>
      <Link
        href={href}
        className="relative block overflow-hidden border-b border-border/60 bg-media"
        aria-label={t('product.viewDetails', { name: product.ItemName })}
        tabIndex={-1}
      >
        <ApiImage
          path={product.ImageUrl}
          alt={product.ItemName}
          className={cn(
            'aspect-square w-full object-contain p-5 transition-transform duration-700 ease-smooth group-hover:scale-[1.05]',
            !product.IsInStock && 'opacity-50 grayscale-[40%]',
          )}
          placeholderClassName="bg-surface-muted p-0"
        />
        {badge && (
          <Badge variant="glass" className="absolute top-2.5 left-2.5">
            {badge}
          </Badge>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-3 sm:p-3.5">
        <h3 className="line-clamp-2 min-h-10 text-[13.5px] leading-5 font-medium text-foreground/90">
          <Link href={href} className="transition-colors group-hover:text-primary after:absolute after:inset-0">
            {product.ItemName}
          </Link>
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2">
          <p className="flex min-w-0 flex-col leading-tight">
            <span className="text-base font-bold tracking-tight text-price tabular-nums">
              {formatPrice(product.Price)}
            </span>
            {product.UomName && (
              <span className="truncate text-[11px] text-muted-foreground">
                {t('product.perUnit', { unit: product.UomName })}
              </span>
            )}
          </p>
          {product.IsInStock ? (
            <AddButton product={product} />
          ) : (
            <span className="shrink-0 pb-px text-[11.5px] font-medium text-muted-foreground">
              {t('product.outOfStock')}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

/** "Add" → spinner → "Added" for a moment. */
function AddButton({ product }: { product: ProductSummary }) {
  const { t } = useI18n();
  const { add, isPending } = useAddToCart();
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(timer);
  }, [added]);

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => add({ itemId: product.ItemID, sizeId: null, quantity: 1 }, { onAdded: () => setAdded(true) })}
      aria-label={`${t('product.addToCart')}: ${product.ItemName}`}
      className={cn(
        'relative z-10 inline-flex h-9 shrink-0 items-center gap-1.5 rounded-control border px-3 text-[13px] font-semibold transition-[background-color,border-color,color,scale] duration-300 ease-smooth active:scale-95 [&_svg]:size-4',
        added
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-border bg-surface text-primary hover:border-primary hover:bg-primary hover:text-primary-foreground',
      )}
    >
      {isPending ? (
        <LoaderCircle className="animate-spin" />
      ) : added ? (
        <Check className="animate-fade-in" strokeWidth={2.5} />
      ) : (
        <Plus />
      )}
      {t(added ? 'product.added' : 'product.add')}
    </button>
  );
}
