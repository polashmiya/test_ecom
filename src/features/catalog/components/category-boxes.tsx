'use client';

import { ArrowUpRight } from 'lucide-react';
import { routes } from '@/config/routes';
import { useI18n } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { SmoothLink } from '@/components/ui/smooth-link';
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
  // square picture tiles once the admin has added pictures, slim text tiles until then
  const hasImages = boxes.some((c) => c.ImageUrl);

  return (
    <section aria-label={t('catalog.ourCategories')}>
      <SectionHeading title={t('catalog.ourCategories')} />
      <ul
        className={cn(
          'grid stagger gap-2.5',
          hasImages
            ? 'grid-cols-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-6 2xl:grid-cols-8'
            : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6',
        )}
      >
        {boxes.map((category) => {
          const count = category.InStockCount ?? category.ProductCount;
          const label = (
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <b className="truncate text-[13.5px] leading-tight font-semibold transition-colors group-hover:text-primary">
                {category.CategoryName}
              </b>
              <small className="text-[11px] text-muted-foreground">
                {count === 1 ? t('catalog.itemCountOne') : t('catalog.itemCount', { count: formatNumber(count) })}
              </small>
            </span>
          );
          return (
            <li key={category.CategoryID}>
              <SmoothLink
                href={routes.category(businessUnit.BusinessUnitID, category.CategoryID)}
                className={cn(
                  'group flex h-full card-hover overflow-hidden card-surface',
                  hasImages ? 'flex-col' : 'h-15 items-center gap-2 px-4',
                )}
              >
                {hasImages ? (
                  <>
                    <span className="block aspect-square w-full overflow-hidden border-b border-border/60 bg-surface-muted">
                      <ApiImage
                        path={category.ImageUrl}
                        alt=""
                        className="size-full transition-transform duration-700 ease-smooth group-hover:scale-[1.05]"
                      />
                    </span>
                    <span className="flex p-3">{label}</span>
                  </>
                ) : (
                  <>
                    {label}
                    <ArrowUpRight className="size-4 shrink-0 text-muted-foreground/50 transition-[color,translate] duration-300 ease-smooth group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                  </>
                )}
              </SmoothLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
