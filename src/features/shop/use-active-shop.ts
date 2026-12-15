'use client';

import { useParams } from 'next/navigation';
import { parseId } from '@/lib/utils/parse-id';
import { useSavedBranchId } from '@/features/branch/branch-store';
import { useBusinessUnit, useSite } from '@/features/site/site-provider';
import { sellsOnline } from '@/features/site/types';

/**
 * The business unit and saved branch of the current URL, for parts outside the
 * shop layout (header, footer). Both are null on the group home; the branch is
 * also null for an information-only concern, which has no catalog or cart.
 */
export function useActiveShop() {
  const params = useParams<{ businessUnitId?: string }>();
  const site = useSite();
  const businessUnitId = parseId(params.businessUnitId);
  const businessUnit = useBusinessUnit(businessUnitId);
  const savedBranchId = useSavedBranchId(site.AccountID, businessUnitId ?? 0);
  const canShop = businessUnit !== null && sellsOnline(businessUnit);
  const branch = canShop ? (businessUnit.Branches.find((b) => b.BranchID === savedBranchId) ?? null) : null;
  return { site, businessUnit, branch, canShop };
}
