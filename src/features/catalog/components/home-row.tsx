'use client';

import Link from 'next/link';
import { ArrowRight, LayoutGrid, Sparkles } from 'lucide-react';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { SectionHeading } from '@/components/ui/section-heading';
import { useShop } from '@/features/shop/shop-context';
import type { HomeRow as HomeRowData } from '../types';
import { ProductCard } from './product-card';

/**
 * One home row (S5): a home section or an "On home" category, in admin order.
 * 5 / 3 / 2 cards visible on desktop / tablet / phone, the rest scroll.
 * "See all" when the row has more products than it shows: a section opens the
 * list with homeSectionId, a category with categoryId (3.9).
 */
export function HomeRow({ row }: { row: HomeRowData }) {
  const t = useT();
  const { businessUnit } = useShop();
  const buId = businessUnit.BusinessUnitID;
  const seeAllHref = row.RowType === 'section' ? routes.section(buId, row.RowID) : routes.category(buId, row.RowID);
  const hasMore = row.ProductCount > row.Products.length;

  return (
    <section aria-label={row.Title}>
      <SectionHeading
        icon={row.RowType === 'section' ? <Sparkles /> : <LayoutGrid />}
        title={row.Title}
        action={
          hasMore && (
            <Link
              href={seeAllHref}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-pill border border-border bg-surface px-3.5 text-[13px] font-semibold text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
            >
              {t('catalog.seeAll')}
              <ArrowRight className="size-3.5" />
            </Link>
          )
        }
      />
      <ul className="-mx-1 scrollbar-none grid snap-x snap-proximity auto-cols-[calc((100%-0.75rem)/2)] grid-flow-col gap-3 overflow-x-auto px-1 pt-1 pb-3 sm:auto-cols-[calc((100%-2rem)/3)] sm:gap-4 xl:auto-cols-[calc((100%-4rem)/5)]">
        {row.Products.map((product) => (
          <li key={product.ItemID} className="snap-start">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
