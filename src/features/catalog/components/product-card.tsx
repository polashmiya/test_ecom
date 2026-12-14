'use client';

import Link from 'next/link';
import { ShoppingBag, Sparkles, TrendingUp } from 'lucide-react';
import { features } from '@/config/features';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { ApiImage } from '@/components/ui/api-image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Price } from '@/components/ui/price';
import { StockStatus } from '@/components/ui/stock-status';
import { useShop } from '@/features/shop/shop-context';
import type { ProductSummary } from '../types';

/** Product card used in home rows, the item list and "You may also like". */
export function ProductCard({ product, className }: { product: ProductSummary; className?: string }) {
  const t = useT();
  const { businessUnit } = useShop();
  const href = routes.product(businessUnit.BusinessUnitID, product.ItemID);

  return (
    <article
      className={cn(
        'group relative flex h-full flex-col rounded-card border border-border bg-surface p-3 transition-[box-shadow,border-color] duration-200 hover:border-primary/40 hover:shadow-card-hover',
        className,
      )}
    >
      <Link
        href={href}
        className="relative block overflow-hidden rounded-control bg-white"
        aria-label={t('product.viewDetails', { name: product.ItemName })}
        tabIndex={-1}
      >
        <ApiImage
          path={product.ImageUrl}
          alt={product.ItemName}
          className={cn(
            'aspect-square w-full object-contain p-2 transition-transform duration-300 group-hover:scale-105',
            !product.IsInStock && 'opacity-60 grayscale-[35%]',
          )}
          placeholderClassName="bg-surface-muted p-0"
        />
        {(product.IsFeatured || product.IsBestSelling) && (
          <span className="absolute top-1.5 left-1.5 flex flex-col items-start gap-1">
            {product.IsBestSelling && (
              <Badge variant="accent">
                <TrendingUp />
                {t('product.bestSelling')}
              </Badge>
            )}
            {product.IsFeatured && (
              <Badge variant="primary">
                <Sparkles />
                {t('product.featured')}
              </Badge>
            )}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col items-center gap-1 pt-3 text-center">
        <h3 className="line-clamp-2 min-h-[2.5rem] text-sm leading-5 font-semibold">
          <Link href={href} className="after:absolute after:inset-0 hover:text-primary">
            {product.ItemName}
          </Link>
        </h3>
        <Price value={product.Price} unit={product.UomName} className="[&>span:first-child]:text-lg" />
        <StockStatus inStock={product.IsInStock} />
        <Button
          size="sm"
          variant="outline"
          block
          className="relative z-10 mt-2 h-9 border-primary/30 font-semibold text-primary hover:border-primary hover:bg-primary hover:text-primary-foreground"
          disabled={!features.cart || !product.IsInStock}
          title={features.cart ? undefined : t('product.cartComingSoon')}
        >
          <ShoppingBag />
          {t('product.addToCart')}
        </Button>
      </div>
    </article>
  );
}
