'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { ShopScope } from '@/lib/query/keys';
import type { Branch, BusinessUnit, Site } from '@/features/site/types';

export interface ShopContextValue {
  site: Site;
  businessUnit: BusinessUnit;
  branch: Branch;
  scope: ShopScope;
}

const ShopContext = createContext<ShopContextValue | null>(null);

/** Everything under /shop/[businessUnitId] once a branch is chosen. */
export function ShopProvider({
  site,
  businessUnit,
  branch,
  children,
}: Omit<ShopContextValue, 'scope'> & { children: ReactNode }) {
  const value = useMemo<ShopContextValue>(
    () => ({
      site,
      businessUnit,
      branch,
      scope: { accountId: site.AccountID, businessUnitId: businessUnit.BusinessUnitID, branchId: branch.BranchID },
    }),
    [site, businessUnit, branch],
  );
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopContextValue {
  const value = useContext(ShopContext);
  if (!value) throw new Error('useShop must be used inside a /shop/[businessUnitId] route.');
  return value;
}

/** Null outside a shop route (header, footer). */
export function useOptionalShop(): ShopContextValue | null {
  return useContext(ShopContext);
}

export function useShopScope(): ShopScope {
  return useShop().scope;
}
