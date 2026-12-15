'use client';

import { Headset, MapPin, Phone, RotateCcw, Scale } from 'lucide-react';
import type { ReactNode } from 'react';
import { useT } from '@/i18n/i18n-provider';
import { useBranchDialog } from '@/features/branch/branch-dialog-store';
import type { ProductDetail } from '@/features/catalog/types';
import { useShop } from '@/features/shop/shop-context';

/**
 * "Shopping info" beside the product: the branch whose price and stock are
 * shown (with a quick change), its phone, the help line, the return policy, and
 * the weight note for items sold by weight. Only real API data, no invented promises.
 */
export function ShoppingInfoPanel({ product }: { product: ProductDetail }) {
  const t = useT();
  const { businessUnit, branch } = useShop();
  const openBranchDialog = useBranchDialog((state) => state.open);
  const helpLine = businessUnit.MobileNumber !== branch.MobileNumber ? businessUnit.MobileNumber : null;

  return (
    <aside
      className="border-border/70 max-xl:border-t max-xl:pt-6 xl:border-l xl:pl-8"
      aria-label={t('product.shoppingInfo')}
    >
      <h2 className="mb-4 text-sm font-semibold">{t('product.shoppingInfo')}</h2>
      <ul className="flex flex-col gap-5">
        <InfoRow icon={<MapPin />} label={t('product.yourBranch')}>
          <span className="block font-semibold text-foreground">{branch.BranchName}</span>
          {branch.BranchAddress && <span className="block">{branch.BranchAddress}</span>}
          <span className="block">{t('product.branchNote', { branch: branch.BranchName })}</span>
          {businessUnit.Branches.length > 1 && (
            <button
              type="button"
              onClick={() =>
                openBranchDialog(businessUnit.BusinessUnitID, window.location.pathname + window.location.search)
              }
              className="mt-1 font-semibold text-primary underline-offset-4 hover:underline"
            >
              {t('branch.change')}
            </button>
          )}
        </InfoRow>

        {branch.MobileNumber && (
          <InfoRow icon={<Phone />} label={t('product.branchPhone')}>
            <a href={`tel:${branch.MobileNumber}`} className="font-semibold text-foreground hover:text-primary">
              {branch.MobileNumber}
            </a>
          </InfoRow>
        )}

        {helpLine && (
          <InfoRow icon={<Headset />} label={t('header.helpLine')}>
            <a href={`tel:${helpLine}`} className="font-semibold text-foreground hover:text-primary">
              {helpLine}
            </a>
          </InfoRow>
        )}

        {businessUnit.ReturnPolicy && (
          <InfoRow icon={<RotateCcw />} label={t('product.returnPolicy')}>
            <span className="whitespace-pre-line">{businessUnit.ReturnPolicy}</span>
          </InfoRow>
        )}

        {product.AllowDecimalQuantity && (
          <InfoRow icon={<Scale />} label={t('product.soldByWeight')}>
            {t('product.weightNote')}
          </InfoRow>
        )}
      </ul>
    </aside>
  );
}

function InfoRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 shrink-0 text-primary [&_svg]:size-[1.1rem] [&_svg]:stroke-[1.75]">{icon}</span>
      <div className="min-w-0 flex-1 text-[13px] leading-relaxed text-muted-foreground">
        <p className="mb-0.5 text-xs text-muted-foreground">{label}</p>
        {children}
      </div>
    </li>
  );
}
