'use client';

import Link from 'next/link';
import { ShoppingBag, Sparkles, TrendingUp } from 'lucide-react';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { ApiImage } from '@/components/ui/api-image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Price } from '@/components/ui/price';
import { useAddToCart } from '@/features/cart/use-add-to-cart';
import { useShop } from '@/features/shop/shop-context';
import type { ProductSummary } from '../types';

/** Product card used in home rows, the item list and "You may also like". */
export function ProductCard({ product, className }: { product: ProductSummary; className?: string }) {
  const t = useT();
  const { businessUnit } = useShop();
  const { add, isPending } = useAddToCart();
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
      </Link>

      <div className="flex flex-1 flex-col gap-2 px-1.5 pt-3 pb-1.5">
        <h3 className="line-clamp-2 min-h-10 text-[13.5px] leading-5 font-semibold text-foreground/90">
          <Link href={href} className="transition-colors after:absolute after:inset-0 hover:text-primary">
            {product.ItemName}
          </Link>
        </h3>
        <Price value={product.Price} unit={product.UomName} className="mt-auto [&>span:first-child]:text-[1.05rem]" />
        {product.IsInStock ? (
          <Button
            size="sm"
            shape="pill"
            variant="soft"
            block
            className="relative z-10 mt-1"
            disabled={isPending}
            onClick={() => add({ itemId: product.ItemID, sizeId: null, quantity: 1 })}
            aria-label={`${t('product.addToCart')}: ${product.ItemName}`}
          >
            <ShoppingBag />
            <span className="truncate">{t('product.addToCart')}</span>
          </Button>
        ) : (
          // out of stock: a calm grey label in the button's place, not a faded button
          <span className="mt-1 inline-flex h-9 w-full items-center justify-center rounded-pill bg-surface-muted text-[13px] font-semibold text-muted-foreground">
            {t('product.outOfStock')}
          </span>
        )}
      </div>
    </article>
  );
}
