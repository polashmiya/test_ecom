'use client';

import { useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';
import type { PanelSelection } from '@/features/catalog/components/category-panel';
import { ProductListing } from '@/features/catalog/components/product-listing';
import { useCategories, useStorefront } from '@/features/catalog/hooks';
import { useListingSource } from '@/features/catalog/use-listing-source';
import { CatalogLayout } from './catalog-layout';

/**
 * Sidebar + content of the home and of every product list. It stays mounted
 * while the customer goes from one list to another: the sidebar does not move
 * and the old products stay until the new ones arrive, so nothing jumps.
 */
export function CatalogShell({ children }: { children: ReactNode }) {
  const source = useListingSource();
  const searchParams = useSearchParams();
  const isHome = source === null;
  // on the home the storefront call brings the categories along: no second request
  const storefront = useStorefront({ enabled: isHome });
  const categories = useCategories({ enabled: !isHome });

  // a home that shows one message (error, or nothing for sale yet) has no sidebar
  const messageOnly =
    isHome && (storefront.data ? storefront.data.Categories.TotalProductCount === 0 : storefront.isError);
  if (messageOnly) return children;

  const filtered = !!searchParams.get('search') || !!searchParams.get('tag');
  const selection: PanelSelection = isHome
    ? { kind: 'home' }
    : source.kind === 'category'
      ? { kind: 'category', categoryId: source.categoryId, subCategoryId: source.subCategoryId }
      : source.kind === 'all' && !filtered
        ? { kind: 'all' }
        : { kind: 'other' };

  return (
    <CatalogLayout
      categories={isHome ? storefront.data?.Categories : categories.data}
      categoriesLoading={isHome ? storefront.isPending : categories.isPending}
      selection={selection}
    >
      {isHome ? children : <ProductListing source={source} />}
    </CatalogLayout>
  );
}
