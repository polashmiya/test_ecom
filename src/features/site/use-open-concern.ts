'use client';

import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useBranchDialog } from '@/features/branch/branch-dialog-store';
import { sellsOnline, type BusinessUnit } from './types';

/** Opens a concern: the branch picker first when it sells online, else straight to its page. */
export function useOpenConcern() {
  const router = useRouter();
  const openBranchDialog = useBranchDialog((state) => state.open);
  return (businessUnit: BusinessUnit) => {
    const href = routes.shop(businessUnit.BusinessUnitID);
    if (sellsOnline(businessUnit) && businessUnit.Branches.length > 0)
      openBranchDialog(businessUnit.BusinessUnitID, href);
    else router.push(href);
  };
}
