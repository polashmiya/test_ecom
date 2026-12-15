import type { ProductListFilter } from '@/features/catalog/types';

/** Shop scope every catalog call needs (guide 3: "Which ids to send"). */
export interface ShopScope {
  accountId: number;
  businessUnitId: number;
  branchId: number;
}

/**
 * All TanStack Query keys. Branch-dependent data includes `branchId`, so a
 * branch change refetches it and a late response for the old branch is never
 * shown (guide S9: ignore stale responses).
 */
export const queryKeys = {
  site: (domain: string) => ['site', domain] as const,
  popup: (accountId: number, businessUnitId: number) => ['popup', accountId, businessUnitId] as const,
  storefront: (scope: ShopScope, perRow: number) => ['storefront', scope, perRow] as const,
  categories: (scope: ShopScope) => ['categories', scope] as const,
  products: (scope: ShopScope, filter: ProductListFilter) => ['products', scope, filter] as const,
  product: (scope: ShopScope, itemId: number) => ['product', scope, itemId] as const,
  cart: (scope: ShopScope) => ['cart', scope] as const,
  cartSummary: (accountId: number) => ['cart-summary', accountId] as const,
};
