'use client';

import { LayoutGrid, Sparkles } from 'lucide-react';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { SectionHeading, SectionLink } from '@/components/ui/section-heading';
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
        action={hasMore && <SectionLink href={seeAllHref}>{t('catalog.seeAll')}</SectionLink>}
      />
      <ul className="-mx-2 scrollbar-none grid snap-x snap-proximity auto-cols-[calc((100%-0.75rem)/2)] grid-flow-col gap-3 overflow-x-auto px-2 pt-2 pb-4 sm:auto-cols-[calc((100%-2.5rem)/3)] sm:gap-5 xl:auto-cols-[calc((100%-5rem)/5)]">
        {row.Products.map((product) => (
          <li key={product.ItemID} className="snap-start">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
