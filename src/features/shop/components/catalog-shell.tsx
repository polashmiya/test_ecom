'use client';

import type { ReactNode } from 'react';
import { ProductListing } from '@/features/catalog/components/product-listing';
import { useListingSource } from '@/features/catalog/use-listing-source';

/**
 * Draws the home (children) or, for every list URL, the product list. The list
 * stays mounted while the customer goes from one list to another: the old
 * products stay until the new ones arrive, so nothing jumps.
 */
export function CatalogShell({ children }: { children: ReactNode }) {
  const source = useListingSource();
  if (!source) return children;
  return (
    <div className="container-page py-4 lg:py-6">
      <ProductListing source={source} />
    </div>
  );
}
