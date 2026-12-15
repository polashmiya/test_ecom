'use client';

import { ShoppingBag } from 'lucide-react';
import { useI18n } from '@/i18n/i18n-provider';
import { useCartPanel } from '../cart-panel-store';
import { useCartCount } from '../hooks';

/** Line count bubble, shared by the header button and the phone tab bar. */
export function CartCountBadge({ count }: { count: number }) {
  const { formatNumber } = useI18n();
  if (count === 0) return null;
  return (
    <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-pill bg-accent px-1 text-[11px] leading-none font-bold text-accent-foreground tabular-nums ring-2 ring-surface">
      {formatNumber(count)}
    </span>
  );
}

/** Header cart button with the number of lines of the chosen concern (S11). */
export function CartButton({ accountId, businessUnitId }: { accountId: number; businessUnitId: number }) {
  const { t, formatNumber } = useI18n();
  const open = useCartPanel((state) => state.open);
  const count = useCartCount(accountId, businessUnitId);
  return (
    <button
      type="button"
      onClick={open}
      aria-label={t('cart.openWithCount', { count: formatNumber(count) })}
      className="relative hidden size-10 place-items-center rounded-pill bg-primary text-primary-foreground shadow-glow transition-colors hover:bg-primary-hover md:grid"
    >
      <ShoppingBag className="size-[1.15rem]" />
      <CartCountBadge count={count} />
    </button>
  );
}
