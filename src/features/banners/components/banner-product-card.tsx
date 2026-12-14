'use client';

import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { routes } from '@/config/routes';
import { useI18n } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { ApiImage } from '@/components/ui/api-image';
import { buttonVariants } from '@/components/ui/button';
import type { BannerProduct } from '@/features/site/types';

/**
 * Product card inside a banner. "Shop now" opens the product in the product's
 * own business unit; the shop gate asks for that unit's branch first if none
 * is saved (S3).
 */
export function BannerProductCard({ product }: { product: BannerProduct }) {
  const { t, formatPrice } = useI18n();
  return (
    <div className="flex w-full shrink-0 animate-rise items-center gap-4 rounded-card border border-on-brand/20 bg-on-brand/10 p-3 shadow-lift backdrop-blur-md [animation-delay:120ms] sm:w-56 sm:rotate-2 sm:flex-col sm:p-4 sm:text-center">
      <ApiImage
        path={product.ImageUrl}
        alt={product.ItemName}
        className="aspect-square w-20 shrink-0 rounded-inner bg-media object-contain p-2 sm:w-full"
        placeholderClassName="bg-on-brand/20 text-on-brand/70"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:items-center">
        <b className="line-clamp-2 text-sm leading-snug font-semibold">{product.ItemName}</b>
        <span className="font-display text-xl font-semibold text-accent">{formatPrice(product.Price)}</span>
        <Link
          href={routes.product(product.BusinessUnitID, product.ItemID)}
          className={cn(buttonVariants({ variant: 'onDark', size: 'sm', shape: 'pill' }), 'self-start sm:self-auto')}
        >
          <ShoppingBag />
          {t('banner.shopNow')}
        </Link>
      </div>
    </div>
  );
}
