'use client';

import Link from 'next/link';
import { LayoutGrid } from 'lucide-react';
import { routes } from '@/config/routes';
import { useI18n } from '@/i18n/i18n-provider';
import { ApiImage } from '@/components/ui/api-image';
import { SectionHeading } from '@/components/ui/section-heading';
import { useShop } from '@/features/shop/shop-context';
import type { Category } from '../types';

/**
 * "Our Product Categories" tiles (S5): categories marked for home
 * (`IsShowOnHome`) that have products. The count is `InStockCount` for the
 * chosen branch, so a tile never advertises products that are out of stock there.
 */
export function CategoryBoxes({ categories }: { categories: Category[] }) {
  const { t, formatNumber } = useI18n();
  const { businessUnit } = useShop();
  const boxes = categories.filter((c) => c.IsShowOnHome && c.ProductCount > 0);
  if (boxes.length === 0) return null;

  return (
    <section aria-label={t('catalog.ourCategories')}>
      <SectionHeading icon={<LayoutGrid />} title={t('catalog.ourCategories')} />
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-5 xl:grid-cols-6">
        {boxes.map((category) => {
          const count = category.InStockCount ?? category.ProductCount;
          return (
            <li key={category.CategoryID}>
              <Link
                href={routes.category(businessUnit.BusinessUnitID, category.CategoryID)}
                className="group flex h-full card-hover flex-col items-center gap-3 card-surface p-2 pb-3.5 text-center"
              >
                <span className="relative block aspect-square w-full overflow-hidden rounded-inner bg-soft-well">
                  {category.ImageUrl ? (
                    <ApiImage
                      path={category.ImageUrl}
                      alt=""
                      className="size-full transition-transform duration-500 ease-out group-hover:scale-[1.07]"
                    />
                  ) : (
                    <span className="grid size-full place-items-center text-primary/60">
                      <LayoutGrid className="size-1/4" strokeWidth={1.25} />
                    </span>
                  )}
                </span>
                <span className="flex min-w-0 flex-col gap-0.5 px-1">
                  <b className="line-clamp-1 text-[13px] leading-tight font-semibold transition-colors group-hover:text-primary">
                    {category.CategoryName}
                  </b>
                  <small className="text-[11px] font-medium text-muted-foreground">
                    {count === 1 ? t('catalog.itemCountOne') : t('catalog.itemCount', { count: formatNumber(count) })}
                  </small>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
