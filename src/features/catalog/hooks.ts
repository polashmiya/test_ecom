'use client';

import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { storeConfig } from '@/config/store';
import { queryKeys } from '@/lib/query/keys';
import { useShopScope } from '@/features/shop/shop-context';
import { fetchCategories, fetchProduct, fetchProducts, fetchStorefront } from './api';
import type { ProductListFilter } from './types';

/** Business unit home (S5). Also fills the category cache, so the panel needs no second call. */
export function useStorefront({ enabled = true }: { enabled?: boolean } = {}) {
  const scope = useShopScope();
  const queryClient = useQueryClient();
  const perRow = storeConfig.homeRowProductCount;
  return useQuery({
    queryKey: queryKeys.storefront(scope, perRow),
    enabled,
    queryFn: async ({ signal }) => {
      const data = await fetchStorefront(scope, perRow, signal);
      queryClient.setQueryData(queryKeys.categories(scope), data.Categories);
      return data;
    },
  });
}

/** Category tree with counts (3.3). Counts do not change with the branch except InStockCount. */
export function useCategories({ enabled = true }: { enabled?: boolean } = {}) {
  const scope = useShopScope();
  return useQuery({
    queryKey: queryKeys.categories(scope),
    enabled,
    queryFn: ({ signal }) => fetchCategories(scope, signal),
  });
}

export function useProducts(filter: ProductListFilter) {
  const scope = useShopScope();
  return useQuery({
    queryKey: queryKeys.products(scope, filter),
    queryFn: ({ signal }) => fetchProducts(scope, filter, signal),
    // keep the current page on screen while the next one loads
    placeholderData: keepPreviousData,
  });
}

export function useProduct(itemId: number) {
  const scope = useShopScope();
  return useQuery({
    queryKey: queryKeys.product(scope, itemId),
    queryFn: ({ signal }) => fetchProduct(scope, itemId, signal),
  });
}
