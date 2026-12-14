'use client';

import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useBusinessUnit, useSite } from '@/features/site/site-provider';
import { useBranchDialog } from '../branch-dialog-store';
import { useBranchStore } from '../branch-store';
import { BranchPickerDialog } from './branch-picker-dialog';

/** The one app-wide branch picker, opened through useBranchDialog().open(...). */
export function BranchDialogHost() {
  const router = useRouter();
  const site = useSite();
  const { businessUnitId, nextHref, close } = useBranchDialog();
  const businessUnit = useBusinessUnit(businessUnitId);
  const setBranch = useBranchStore((state) => state.setBranch);
  const savedBranchId = useBranchStore((state) =>
    businessUnitId === null ? null : (state.accounts[site.AccountID]?.branchByBusinessUnit[businessUnitId] ?? null),
  );

  if (!businessUnit || businessUnit.Branches.length === 0) return null;

  return (
    <BranchPickerDialog
      key={businessUnit.BusinessUnitID}
      open
      businessUnit={businessUnit}
      initialBranchId={savedBranchId}
      onCancel={close}
      onConfirm={(branchId) => {
        setBranch(site.AccountID, businessUnit.BusinessUnitID, branchId);
        close();
        router.push(nextHref ?? routes.shop(businessUnit.BusinessUnitID));
      }}
    />
  );
}
