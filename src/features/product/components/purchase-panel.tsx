'use client';

import { Phone, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { features } from '@/config/features';
import { storeConfig } from '@/config/store';
import { useI18n } from '@/i18n/i18n-provider';
import { Button } from '@/components/ui/button';
import { ChipButton } from '@/components/ui/chip';
import type { CartItemInput } from '@/features/cart/types';
import { useAddToCart } from '@/features/cart/use-add-to-cart';
import type { ProductDetail } from '@/features/catalog/types';
import { useShop } from '@/features/shop/shop-context';
import { QuantityStepper } from './quantity-stepper';

/**
 * Size, quantity with a live total, Add to cart / Buy now (S7).
 *  - IsSizeRequired: size buttons, none preselected; buying stays disabled until one is picked.
 *  - Out of stock: quantity and buttons disabled.
 *  - "Buy now" adds the product and opens the cart.
 *  - Checkout is not built (features.checkout = false): meanwhile an "Order by
 *    phone" line calls the branch (or the business unit's help line).
 */
export function PurchasePanel({ product }: { product: ProductDetail }) {
  const { t, formatPrice } = useI18n();
  const { businessUnit, branch } = useShop();
  const phone = branch.MobileNumber || businessUnit.MobileNumber;
  const step = product.AllowDecimalQuantity ? storeConfig.decimalQuantityStep : 1;
  const [selection, setSelection] = useState<CartItemInput>({ itemId: product.ItemID, sizeId: null, quantity: 1 });
  const [triedWithoutSize, setTriedWithoutSize] = useState(false);
  const { add, isPending } = useAddToCart();

  const needsSize = product.IsSizeRequired && selection.sizeId === null;
  // Real disabled state: nothing to sell, or a request is running. A missing size
  // only looks disabled, so a click can explain why ("Select a size").
  const disabled = !product.IsInStock || isPending;
  const total = Math.round(product.Price * selection.quantity * 100) / 100;

  const attempt = (openCart: boolean) => {
    if (needsSize) {
      setTriedWithoutSize(true);
      return;
    }
    add(selection, { openCart });
  };

  return (
    <div className="flex flex-col gap-5">
      {product.IsSizeRequired && (
        <fieldset>
          <legend className="mb-2.5 text-sm font-semibold">{t('product.size')}</legend>
          <div className="flex flex-wrap gap-2">
            {product.Sizes.map((size) => (
              <ChipButton
                key={size.SizeID}
                active={selection.sizeId === size.SizeID}
                disabled={!product.IsInStock}
                onClick={() => {
                  setSelection((s) => ({ ...s, sizeId: size.SizeID }));
                  setTriedWithoutSize(false);
                }}
              >
                {size.SizeName}
              </ChipButton>
            ))}
          </div>
          {needsSize && product.IsInStock && (
            <p
              role={triedWithoutSize ? 'alert' : undefined}
              className={
                triedWithoutSize ? 'mt-2 text-sm font-medium text-danger' : 'mt-2 text-sm text-muted-foreground'
              }
            >
              {t('product.selectSize')}
            </p>
          )}
        </fieldset>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <QuantityStepper
            value={selection.quantity}
            step={step}
            unit={product.UomName}
            disabled={!product.IsInStock}
            onChange={(quantity) => setSelection((s) => ({ ...s, quantity }))}
          />
          {product.IsInStock && selection.quantity !== 1 && (
            <p className="ml-auto animate-fade-in text-sm text-muted-foreground" aria-live="polite">
              {t('product.total')}{' '}
              <span className="ml-1 text-lg font-bold text-price tabular-nums">{formatPrice(total)}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            size="lg"
            variant="outline"
            className="px-3 aria-disabled:pointer-events-auto"
            disabled={disabled}
            aria-disabled={needsSize || undefined}
            onClick={() => attempt(false)}
          >
            <ShoppingBag />
            {t('product.addToCart')}
          </Button>
          <Button
            size="lg"
            className="px-3 aria-disabled:pointer-events-auto"
            disabled={disabled}
            aria-disabled={needsSize || undefined}
            onClick={() => attempt(true)}
          >
            {t('product.buyNow')}
          </Button>
        </div>
      </div>

      {!features.checkout && phone && (
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          {t('product.orderByPhoneText')}{' '}
          <a
            href={`tel:${phone}`}
            className="inline-flex items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline"
          >
            <Phone className="size-3.5" />
            {t('product.callNumber', { number: phone })}
          </a>
        </p>
      )}
    </div>
  );
}
