'use client';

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
    <section aria-label={row.Title} className="reveal">
      <SectionHeading
        title={row.Title}
        action={hasMore && <SectionLink href={seeAllHref}>{t('catalog.seeAll')}</SectionLink>}
      />
      <ul className="-mx-1 scrollbar-none grid snap-x snap-proximity auto-cols-[calc((100%-0.625rem)/2)] grid-flow-col gap-2.5 overflow-x-auto px-1 pt-1 pb-5 sm:auto-cols-[calc((100%-2rem)/3)] sm:gap-4 xl:auto-cols-[calc((100%-4rem)/5)]">
        {row.Products.map((product) => (
          <li key={product.ItemID} className="snap-start">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
