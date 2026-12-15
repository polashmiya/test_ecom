import { storeRequest } from '@/lib/api/client';
import type { ShopScope } from '@/lib/query/keys';
import type { Cart, CartItemInput, CartSummary } from './types';

const keyHeader = (cartKey: string | null): Record<string, string> => (cartKey ? { 'X-Cart-Key': cartKey } : {});

const itemBody = (scope: ShopScope, item: CartItemInput) => ({
  AccountID: scope.accountId,
  BusinessUnitID: scope.businessUnitId,
  BranchID: scope.branchId,
  ItemID: item.itemId,
  SizeID: item.sizeId,
  Quantity: item.quantity,
});

/** The concern's cart, checked against the branch. */
export function fetchCart(scope: ShopScope, cartKey: string | null, signal?: AbortSignal) {
  return storeRequest<Cart>('/cart', { params: { ...scope }, headers: keyHeader(cartKey), signal });
}

/** Adds the quantity; the same product and size again raises that line. */
export function addCartItem(scope: ShopScope, cartKey: string | null, item: CartItemInput) {
  return storeRequest<Cart>('/cart/items', {
    method: 'POST',
    body: itemBody(scope, item),
    headers: keyHeader(cartKey),
  });
}

/**
 * Sets the quantity of a line; 0 removes it. Removing goes through here and not
 * through DELETE, because DELETE checks the rest of the cart against the branch of
 * the last write instead of the branch now chosen.
 */
export function setCartItem(scope: ShopScope, cartKey: string | null, item: CartItemInput) {
  return storeRequest<Cart>('/cart/items', { method: 'PUT', body: itemBody(scope, item), headers: keyHeader(cartKey) });
}

export function clearCart(scope: ShopScope, cartKey: string | null) {
  return storeRequest<Cart>('/cart', {
    method: 'DELETE',
    params: { accountId: scope.accountId, businessUnitId: scope.businessUnitId },
    headers: keyHeader(cartKey),
  });
}

/** Number of lines per concern (header badge). */
export function fetchCartSummary(accountId: number, cartKey: string, signal?: AbortSignal) {
  return storeRequest<CartSummary[]>('/cart/summary', { params: { accountId }, headers: keyHeader(cartKey), signal });
}
