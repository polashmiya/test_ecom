'use client';

import { Phone, ShoppingBag } from 'lucide-react';
import { features } from '@/config/features';
import { useI18n } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import type { ShopScope } from '@/lib/query/keys';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { QueryError } from '@/components/ui/query-error';
import { Skeleton } from '@/components/ui/skeleton';
import { StateMessage } from '@/components/ui/state-message';
import { useActiveShop } from '@/features/shop/use-active-shop';
import type { Branch, BusinessUnit } from '@/features/site/types';
import { cartErrorText } from '../cart-error';
import { useCartKey } from '../cart-key-store';
import { useCartPanel } from '../cart-panel-store';
import { useCart, useCartChange } from '../hooks';
import { CartLineRow } from './cart-line-row';

/** The one app-wide cart drawer (S10): the cart of the concern and branch in the URL. */
export function CartPanelHost() {
  const { site, businessUnit, branch } = useActiveShop();
  const { isOpen, close } = useCartPanel();
  if (!isOpen || !businessUnit || !branch) return null;
  return (
    <CartPanel
      // another concern or branch is another cart view: forget its messages
      key={`${businessUnit.BusinessUnitID}-${branch.BranchID}`}
      accountId={site.AccountID}
      businessUnit={businessUnit}
      branch={branch}
      onClose={close}
    />
  );
}

function CartPanel({
  accountId,
  businessUnit,
  branch,
  onClose,
}: {
  accountId: number;
  businessUnit: BusinessUnit;
  branch: Branch;
  onClose: () => void;
}) {
  const { t, formatPrice } = useI18n();
  const scope: ShopScope = { accountId, businessUnitId: businessUnit.BusinessUnitID, branchId: branch.BranchID };
  const hasKey = useCartKey(accountId) !== null;
  const { data: cart, error, isPending, refetch } = useCart(scope);
  const change = useCartChange(scope);
  const phone = branch.MobileNumber || businessUnit.MobileNumber;
  const lines = cart?.Lines ?? [];

  const body =
    hasKey && isPending ? (
      <div className="flex flex-col gap-4">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-20 rounded-card" />
        ))}
      </div>
    ) : error && !cart ? (
      <QueryError error={error} onRetry={() => refetch()} />
    ) : lines.length === 0 ? (
      <StateMessage
        icon={<ShoppingBag />}
        title={t('cart.emptyTitle')}
        text={t('cart.emptyText')}
        action={
          <Button shape="pill" onClick={onClose}>
            {t('cart.continue')}
          </Button>
        }
      />
    ) : (
      <>
        {change.error && (
          <p role="alert" className="mb-2 rounded-card bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
            {cartErrorText(change.error, t)}
          </p>
        )}
        <ul className={cn('transition-opacity', change.isPending && 'opacity-60')}>
          {lines.map((line) => (
            <CartLineRow
              key={`${line.ItemID}-${line.SizeID ?? 0}`}
              line={line}
              businessUnitId={businessUnit.BusinessUnitID}
              disabled={change.isPending}
              onQuantity={(quantity) =>
                change.mutate({ type: 'set', item: { itemId: line.ItemID, sizeId: line.SizeID, quantity } })
              }
              onNavigate={onClose}
            />
          ))}
        </ul>
        <button
          type="button"
          disabled={change.isPending}
          onClick={() => change.mutate({ type: 'clear' })}
          className="mt-3 text-[13px] font-semibold text-muted-foreground underline-offset-4 transition-colors hover:text-danger hover:underline disabled:opacity-40"
        >
          {t('cart.clear')}
        </button>
      </>
    );

  return (
    <Dialog
      open
      variant="drawer"
      onClose={onClose}
      title={t('cart.title')}
      description={`${businessUnit.BusinessUnitName} · ${branch.BranchName}`}
      footer={
        cart && lines.length > 0 ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold">{t('cart.total')}</span>
              <span className="font-display text-2xl font-semibold text-price tabular-nums">
                {formatPrice(cart.Total)}
              </span>
            </div>
            {!cart.CanCheckout && <p className="text-xs font-medium text-danger">{t('cart.fixIssues')}</p>}
            <Button size="lg" shape="pill" block disabled={!features.checkout || !cart.CanCheckout || change.isPending}>
              {t('cart.checkout')}
            </Button>
            {!features.checkout && (
              <p className="text-center text-xs leading-relaxed text-muted-foreground">
                {t('cart.checkoutSoon')}
                {phone && (
                  <a
                    href={`tel:${phone}`}
                    className="mt-1 flex items-center justify-center gap-1.5 text-sm font-semibold text-primary"
                  >
                    <Phone className="size-3.5" />
                    {t('product.callNumber', { number: phone })}
                  </a>
                )}
              </p>
            )}
          </div>
        ) : undefined
      }
    >
      {body}
    </Dialog>
  );
}
