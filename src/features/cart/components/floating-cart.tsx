'use client';

import { ShoppingBag } from 'lucide-react';
import { useI18n } from '@/i18n/i18n-provider';
import { useActiveShop } from '@/features/shop/use-active-shop';
import { useCartPanel } from '../cart-panel-store';
import { useCartCount } from '../hooks';

/**
 * Cart button that stays in the bottom right corner while the page scrolls.
 * Phones have the same thing in the bottom tab bar, so it shows from tablet up.
 */
export function FloatingCart() {
  const { site, businessUnit, branch, canShop } = useActiveShop();
  if (!businessUnit || !branch || !canShop) return null;
  return <FloatingCartButton accountId={site.AccountID} businessUnitId={businessUnit.BusinessUnitID} />;
}

function FloatingCartButton({ accountId, businessUnitId }: { accountId: number; businessUnitId: number }) {
  const { t, formatNumber } = useI18n();
  const open = useCartPanel((state) => state.open);
  const count = useCartCount(accountId, businessUnitId);
  return (
    <button
      type="button"
      onClick={open}
      aria-label={t('cart.openWithCount', { count: formatNumber(count) })}
      className="fixed right-6 bottom-6 z-40 hidden size-14 animate-rise place-items-center rounded-pill bg-primary text-primary-foreground shadow-popover transition-[background-color,scale] duration-300 ease-smooth hover:scale-105 hover:bg-primary-hover active:scale-95 md:grid"
    >
      <ShoppingBag className="size-[1.35rem]" strokeWidth={1.75} />
      {count > 0 && (
        <span
          // a new key replays the bump when the number changes
          key={count}
          className="absolute -top-1 -right-1 grid h-6 min-w-6 animate-bump place-items-center rounded-pill bg-accent px-1.5 text-xs leading-none font-bold text-accent-foreground tabular-nums ring-2 ring-background"
        >
          {formatNumber(count)}
        </span>
      )}
    </button>
  );
}
