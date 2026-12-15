'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys, type ShopScope } from '@/lib/query/keys';
import { addCartItem, clearCart, fetchCart, fetchCartSummary, setCartItem } from './api';
import { useCartKey, useCartKeyStore } from './cart-key-store';
import type { Cart, CartItemInput, CartSummary } from './types';

type CartChange = { type: 'add' | 'set'; item: CartItemInput } | { type: 'clear' };

/** The cart of one concern and branch. Nothing is fetched until a first product was added. */
export function useCart(scope: ShopScope) {
  const cartKey = useCartKey(scope.accountId);
  return useQuery({
    queryKey: queryKeys.cart(scope),
    queryFn: ({ signal }) => fetchCart(scope, cartKey, signal),
    enabled: cartKey !== null,
    // stock and prices can change any time: check again whenever the panel opens
    staleTime: 5_000,
  });
}

/** Badge number of a concern (S11). */
export function useCartCount(accountId: number, businessUnitId: number): number {
  const cartKey = useCartKey(accountId);
  const { data } = useQuery({
    queryKey: queryKeys.cartSummary(accountId),
    queryFn: ({ signal }) => fetchCartSummary(accountId, cartKey!, signal),
    enabled: cartKey !== null,
    staleTime: 5 * 60_000,
  });
  return data?.find((c) => c.BusinessUnitID === businessUnitId)?.ItemCount ?? 0;
}

/**
 * Every cart change. Writes run one after another (`scope`): without a saved key
 * each "add" makes the server create a new cart, so two at once would lose one.
 * The key is read when the request starts, so a queued add uses the new key.
 */
export function useCartChange(scope: ShopScope) {
  const queryClient = useQueryClient();
  return useMutation({
    scope: { id: 'cart' },
    mutationFn: (change: CartChange) => {
      const cartKey = useCartKeyStore.getState().keys[scope.accountId] ?? null;
      if (change.type === 'clear') return clearCart(scope, cartKey);
      return (change.type === 'add' ? addCartItem : setCartItem)(scope, cartKey, change.item);
    },
    onSuccess: async (cart: Cart) => {
      await queryClient.cancelQueries({ queryKey: ['cart'] });
      queryClient.setQueryData(queryKeys.cart(scope), cart);
      // other branches of this concern now hold an old copy
      queryClient.removeQueries({ queryKey: ['cart'], type: 'inactive' });
      queryClient.setQueryData<CartSummary[]>(queryKeys.cartSummary(scope.accountId), (counts) => [
        ...(counts ?? []).filter((c) => c.BusinessUnitID !== scope.businessUnitId),
        { BusinessUnitID: scope.businessUnitId, ItemCount: cart.ItemCount },
      ]);
      useCartKeyStore.getState().remember(scope.accountId, cart.CartKey);
    },
  });
}
