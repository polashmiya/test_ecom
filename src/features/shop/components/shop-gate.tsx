'use client';

import { useQueryClient } from '@tanstack/react-query';
import { Store } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { hasErrorCode } from '@/lib/api/errors';
import { onApiError } from '@/lib/query/api-error-events';
import { parseId } from '@/lib/utils/parse-id';
import { ButtonLink } from '@/components/ui/button';
import { StateMessage } from '@/components/ui/state-message';
import { BranchPickerDialog } from '@/features/branch/components/branch-picker-dialog';
import { useBranchStore, useSavedBranchId } from '@/features/branch/branch-store';
import { BusinessUnitPopup } from '@/features/popup/components/business-unit-popup';
import { useBusinessUnit, useSite } from '@/features/site/site-provider';
import { sellsOnline } from '@/features/site/types';
import { ShopProvider } from '../shop-context';
import { ConcernInfo } from './concern-info';

/**
 * Guards every /shop/[businessUnitId] page: the business unit must be one of
 * the site's, and a branch must be chosen before any catalog call (branchId is
 * required by the catalog endpoints). A direct link without a saved branch
 * opens the branch picker first (S3 "Shop now", S4). An information-only concern
 * shows its information page on every one of these URLs.
 */
export function ShopGate({ children }: { children: ReactNode }) {
  const t = useT();
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useParams<{ businessUnitId: string }>();
  const site = useSite();
  const businessUnitId = parseId(params.businessUnitId);
  const businessUnit = useBusinessUnit(businessUnitId);
  const savedBranchId = useSavedBranchId(site.AccountID, businessUnitId ?? 0);
  const setBranch = useBranchStore((state) => state.setBranch);
  const clearBranch = useBranchStore((state) => state.clearBranch);
  const branch = businessUnit?.Branches.find((b) => b.BranchID === savedBranchId) ?? null;

  // A saved branch that has since closed: forget it so the picker opens again.
  useEffect(() => {
    if (!businessUnit) return;
    return onApiError((error) => {
      if (hasErrorCode(error, 'BRANCH_NOT_FOUND')) clearBranch(site.AccountID, businessUnit.BusinessUnitID);
      // the admin hid the concern or made it information-only after this page was opened
      if (hasErrorCode(error, 'CONCERN_INFO_ONLY', 'BUSINESS_UNIT_NOT_FOUND')) {
        queryClient.invalidateQueries({ queryKey: ['site'] });
      }
    });
  }, [businessUnit, clearBranch, queryClient, site.AccountID]);

  if (!businessUnit) {
    return (
      <StateMessage
        className="container-page min-h-[60dvh] justify-center"
        icon={<Store />}
        title={t('shop.notAvailableTitle')}
        text={t('shop.notAvailableText')}
        action={<ButtonLink href={routes.home()}>{t('common.backHome')}</ButtonLink>}
      />
    );
  }

  if (!sellsOnline(businessUnit)) {
    return (
      <>
        <BusinessUnitPopup accountId={site.AccountID} businessUnitId={businessUnit.BusinessUnitID} />
        <ConcernInfo businessUnit={businessUnit} />
      </>
    );
  }

  if (businessUnit.Branches.length === 0) {
    return (
      <StateMessage
        className="container-page min-h-[60dvh] justify-center"
        icon={<Store />}
        title={t('shop.noBranchTitle')}
        text={t('shop.noBranchText', { name: businessUnit.BusinessUnitName })}
        action={<ButtonLink href={routes.home()}>{t('common.backHome')}</ButtonLink>}
      />
    );
  }

  if (!branch) {
    return (
      <div className="min-h-[60dvh]">
        <BranchPickerDialog
          key={businessUnit.BusinessUnitID}
          open
          businessUnit={businessUnit}
          initialBranchId={null}
          onConfirm={(branchId) => setBranch(site.AccountID, businessUnit.BusinessUnitID, branchId)}
          onCancel={() => router.push(routes.home())}
        />
      </div>
    );
  }

  return (
    <ShopProvider site={site} businessUnit={businessUnit} branch={branch}>
      <BusinessUnitPopup accountId={site.AccountID} businessUnitId={businessUnit.BusinessUnitID} />
      {children}
    </ShopProvider>
  );
}
