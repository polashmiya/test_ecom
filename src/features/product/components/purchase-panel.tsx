'use client';

import { Info, ShoppingCart, Zap } from 'lucide-react';
import { useState } from 'react';
import { features } from '@/config/features';
import { storeConfig } from '@/config/store';
import { useT } from '@/i18n/i18n-provider';
import { Button } from '@/components/ui/button';
import { ChipButton } from '@/components/ui/chip';
import type { ProductDetail } from '@/features/catalog/types';
import { QuantityStepper } from './quantity-stepper';

/** The line the cart will need once it exists: SizeID is kept with it (3.6). */
export interface PurchaseSelection {
  itemId: number;
  sizeId: number | null;
  quantity: number;
}

/**
 * Size, quantity, Add to cart / Buy now (S7).
 *  - IsSizeRequired: size buttons, none preselected; buying stays disabled until one is picked.
 *  - Out of stock: quantity and buttons disabled.
 *  - The cart is not built (features.cart = false): both buttons stay disabled,
 *    but size and quantity are kept in state for when it is.
 */
export function PurchasePanel({ product }: { product: ProductDetail }) {
  const t = useT();
  const step = product.AllowDecimalQuantity ? storeConfig.decimalQuantityStep : 1;
  const [selection, setSelection] = useState<PurchaseSelection>({ itemId: product.ItemID, sizeId: null, quantity: 1 });
  const [triedWithoutSize, setTriedWithoutSize] = useState(false);

  const needsSize = product.IsSizeRequired && selection.sizeId === null;
  // Real disabled state: no cart yet, or nothing to sell. A missing size only
  // looks disabled, so a click can explain why ("Select a size").
  const disabled = !features.cart || !product.IsInStock;

  const attempt = () => {
    if (needsSize) {
      setTriedWithoutSize(true);
      return;
    }
    // Cart endpoints come later (guide 11); `selection` is what they will take.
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

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          size="lg"
          shape="pill"
          className="flex-1 aria-disabled:pointer-events-auto"
          disabled={disabled}
          aria-disabled={needsSize || undefined}
          onClick={attempt}
        >
          <ShoppingCart />
          {t('product.addToCart')}
        </Button>
        <Button
          size="lg"
          shape="pill"
          variant="accent"
          className="flex-1 aria-disabled:pointer-events-auto"
          disabled={disabled}
          aria-disabled={needsSize || undefined}
          onClick={attempt}
        >
          <Zap />
          {t('product.buyNow')}
        </Button>
      </div>
      {!features.cart && (
        <p className="-mt-1 flex items-center justify-center gap-2 rounded-pill bg-surface-muted py-2 text-xs font-medium text-muted-foreground">
          <Info className="size-3.5 shrink-0" />
          {t('product.cartComingSoon')}
        </p>
      )}
    </div>
  );
}
