'use client';

import { Phone, ShoppingCart, Zap } from 'lucide-react';
import { useState } from 'react';
import { features } from '@/config/features';
import { storeConfig } from '@/config/store';
import { useI18n } from '@/i18n/i18n-provider';
import { Button, buttonVariants } from '@/components/ui/button';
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
 *    phone" card calls the branch (or the business unit's help line).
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
          <legend className="mb-2.5 text-eyebrow text-muted-foreground">{t('product.size')}</legend>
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

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2.5 text-eyebrow text-muted-foreground">{t('product.quantity')}</p>
          <QuantityStepper
            value={selection.quantity}
            step={step}
            unit={product.UomName}
            disabled={!product.IsInStock}
            onChange={(quantity) => setSelection((s) => ({ ...s, quantity }))}
          />
        </div>
        {product.IsInStock && (
          <p className="flex flex-col items-end leading-tight" aria-live="polite">
            <span className="text-eyebrow text-muted-foreground">{t('product.total')}</span>
            <span className="mt-1.5 font-display text-2xl font-semibold text-price tabular-nums">
              {formatPrice(total)}
            </span>
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          size="lg"
          shape="pill"
          className="aria-disabled:pointer-events-auto sm:flex-1"
          disabled={disabled}
          aria-disabled={needsSize || undefined}
          onClick={() => attempt(false)}
        >
          <ShoppingCart />
          {t('product.addToCart')}
        </Button>
        <Button
          size="lg"
          shape="pill"
          variant="accent"
          className="aria-disabled:pointer-events-auto sm:flex-1"
          disabled={disabled}
          aria-disabled={needsSize || undefined}
          onClick={() => attempt(true)}
        >
          <Zap />
          {t('product.buyNow')}
        </Button>
      </div>
      {!features.checkout && phone && (
        <div className="flex flex-col gap-4 rounded-card bg-primary-soft p-4 sm:flex-row sm:items-center">
          <span className="grid size-11 shrink-0 place-items-center rounded-pill bg-primary text-primary-foreground shadow-glow">
            <Phone className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-foreground">{t('product.orderByPhone')}</p>
            <p className="text-[13px] leading-snug text-muted-foreground">{t('product.orderByPhoneText')}</p>
          </div>
          <a href={`tel:${phone}`} className={buttonVariants({ shape: 'pill', className: 'shrink-0' })}>
            <Phone />
            {t('product.callNumber', { number: phone })}
          </a>
        </div>
      )}
    </div>
  );
}
