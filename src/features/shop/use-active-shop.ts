'use client';

import { useParams } from 'next/navigation';
import { parseId } from '@/lib/utils/parse-id';
import { useSavedBranchId } from '@/features/branch/branch-store';
import { useBusinessUnit, useSite } from '@/features/site/site-provider';

/**
 * The business unit and saved branch of the current URL, for parts outside the
 * shop layout (header, footer). Both are null on the group home.
 */
export function useActiveShop() {
  const params = useParams<{ businessUnitId?: string }>();
  const site = useSite();
  const businessUnitId = parseId(params.businessUnitId);
  const businessUnit = useBusinessUnit(businessUnitId);
  const savedBranchId = useSavedBranchId(site.AccountID, businessUnitId ?? 0);
  const branch = businessUnit?.Branches.find((b) => b.BranchID === savedBranchId) ?? null;
  return { site, businessUnit, branch };
}
