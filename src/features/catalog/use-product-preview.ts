'use client';

import { useQueryClient } from '@tanstack/react-query';
import type { ProductListResult, ProductSummary, Storefront } from './types';

/** The product as a list or home row already showed it, so its page can start with the picture, name and price. */
export function useProductPreview(itemId: number): ProductSummary | undefined {
  const queryClient = useQueryClient();
  const match = (p: ProductSummary) => p.ItemID === itemId;
  for (const [, list] of queryClient.getQueriesData<ProductListResult>({ queryKey: ['products'] })) {
    const found = list?.Items.find(match);
    if (found) return found;
  }
  for (const [, home] of queryClient.getQueriesData<Storefront>({ queryKey: ['storefront'] })) {
    const found = home?.Rows.flatMap((row) => row.Products).find(match);
    if (found) return found;
  }
  return undefined;
}
