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
    <article className={cn('group relative flex h-full card-hover flex-col card-surface p-2', className)}>
      <Link
        href={href}
        className="relative block overflow-hidden rounded-inner bg-media"
        aria-label={t('product.viewDetails', { name: product.ItemName })}
        tabIndex={-1}
      >
        <ApiImage
          path={product.ImageUrl}
          alt={product.ItemName}
          className={cn(
            'aspect-square w-full object-contain p-4 transition-transform duration-500 ease-out group-hover:scale-[1.06]',
            !product.IsInStock && 'opacity-55 grayscale-[40%]',
          )}
          placeholderClassName="bg-soft-well p-0"
        />
        {(product.IsFeatured || product.IsBestSelling) && (
          <span className="absolute top-2 left-2 flex flex-col items-start gap-1">
            {product.IsBestSelling && (
              <Badge variant="accent">
                <TrendingUp />
                {t('product.bestSelling')}
              </Badge>
            )}
            {product.IsFeatured && (
              <Badge variant="glass">
                <Sparkles className="text-accent" />
                {t('product.featured')}
              </Badge>
            )}
          </span>
        )}
        {!product.IsInStock && (
          <span className="absolute inset-x-2 bottom-2 rounded-pill bg-foreground/80 py-1 text-center text-[11px] font-semibold text-background backdrop-blur">
            {t('product.outOfStock')}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 px-1.5 pt-3 pb-1.5">
        <h3 className="line-clamp-2 min-h-10 text-[13.5px] leading-5 font-semibold text-foreground/90">
          <Link href={href} className="transition-colors after:absolute after:inset-0 hover:text-primary">
            {product.ItemName}
          </Link>
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-1">
            <Price value={product.Price} unit={product.UomName} className="[&>span:first-child]:text-[1.05rem]" />
            {product.IsInStock && <StockStatus inStock className="text-[11px]" />}
          </div>
          <Button
            size="icon"
            shape="pill"
            className="relative z-10 shrink-0"
            disabled={!features.cart || !product.IsInStock}
            aria-label={`${t('product.addToCart')}: ${product.ItemName}`}
            title={features.cart ? t('product.addToCart') : t('product.cartComingSoon')}
          >
            <ShoppingBag />
          </Button>
        </div>
      </div>
    </article>
  );
}
