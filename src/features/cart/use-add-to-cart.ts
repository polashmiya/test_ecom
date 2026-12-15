'use client';

import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { hasErrorCode } from '@/lib/api/errors';
import { useToast } from '@/components/ui/toast';
import { useShopScope } from '@/features/shop/shop-context';
import { cartErrorText } from './cart-error';
import { useCartPanel } from './cart-panel-store';
import { useCartChange } from './hooks';
import type { CartItemInput } from './types';

/** "Add to cart" / "Buy now" with its messages. Inside a shop only. */
export function useAddToCart() {
  const t = useT();
  const router = useRouter();
  const scope = useShopScope();
  const openPanel = useCartPanel((state) => state.open);
  const showToast = useToast((state) => state.show);
  const change = useCartChange(scope);

  const add = (item: CartItemInput, options?: { openCart?: boolean; onAdded?: () => void }) =>
    change.mutate(
      { type: 'add', item },
      {
        onSuccess: () => {
          options?.onAdded?.();
          if (options?.openCart) openPanel();
          else
            showToast({
              tone: 'success',
              text: t('cart.added'),
              action: { label: t('cart.view'), onClick: openPanel },
            });
        },
        onError: (error) => {
          // a card has no size picker: the product page has
          if (hasErrorCode(error, 'SIZE_REQUIRED')) router.push(routes.product(scope.businessUnitId, item.itemId));
          else showToast({ tone: 'danger', text: cartErrorText(error, t) });
        },
      },
    );

  return { add, isPending: change.isPending };
}
