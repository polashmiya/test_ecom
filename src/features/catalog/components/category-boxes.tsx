'use client';

import Link from 'next/link';
import { LayoutGrid } from 'lucide-react';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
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
  const t = useT();
  const { businessUnit } = useShop();
  const boxes = categories.filter((c) => c.IsShowOnHome && c.ProductCount > 0);
  if (boxes.length === 0) return null;

  return (
    <section aria-label={t('catalog.ourCategories')}>
      <SectionHeading icon={<LayoutGrid />} title={t('catalog.ourCategories')} />
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {boxes.map((category) => {
          const count = category.InStockCount ?? category.ProductCount;
          return (
            <li key={category.CategoryID}>
              <Link
                href={routes.category(businessUnit.BusinessUnitID, category.CategoryID)}
                className="group relative block aspect-square overflow-hidden rounded-card border border-border bg-surface-muted transition-[box-shadow,border-color] hover:border-primary/40 hover:shadow-card-hover"
              >
                {category.ImageUrl ? (
                  <ApiImage
                    path={category.ImageUrl}
                    alt=""
                    className="size-full transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <span className="grid size-full place-items-center bg-[radial-gradient(circle_at_30%_20%,var(--sf-primary-soft),var(--sf-surface-muted))] text-primary/70">
                    <LayoutGrid className="size-1/4" strokeWidth={1.5} />
                  </span>
                )}
                <span className="absolute inset-x-2 bottom-2 flex flex-col items-center rounded-control bg-surface/92 px-2 py-1.5 text-center shadow-sm backdrop-blur">
                  <b className="line-clamp-1 text-[13px] leading-tight">{category.CategoryName}</b>
                  <small className="text-[11px] text-muted-foreground">
                    {count === 1 ? t('catalog.itemCountOne') : t('catalog.itemCount', { count })}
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
