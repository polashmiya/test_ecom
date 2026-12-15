'use client';

import Link from 'next/link';
import { CircleAlert, Minus, Plus, Trash2 } from 'lucide-react';
import { routes } from '@/config/routes';
import { storeConfig } from '@/config/store';
import { useI18n } from '@/i18n/i18n-provider';
import type { MessageKey } from '@/i18n/translate';
import { cn } from '@/lib/utils/cn';
import { ApiImage } from '@/components/ui/api-image';
import type { CartIssue, CartLine } from '../types';

const issueText: Record<CartIssue, MessageKey> = {
  OUT_OF_STOCK: 'cart.issue.outOfStock',
  STOCK_LIMIT: 'cart.issue.stockLimit',
  NOT_AVAILABLE: 'cart.issue.notAvailable',
  SIZE_INVALID: 'cart.issue.sizeInvalid',
  QUANTITY_INVALID: 'cart.issue.quantityInvalid',
};

const round = (n: number) => Math.round(n * 1000) / 1000;

/** The next quantity. A fraction left on a whole-unit product goes to the nearest whole number. */
function stepQuantity(line: CartLine, direction: 1 | -1): number {
  if (line.AllowDecimalQuantity) return round(line.Quantity + direction * storeConfig.decimalQuantityStep);
  return direction === 1 ? Math.floor(line.Quantity) + 1 : Math.ceil(line.Quantity) - 1;
}

/** One cart line: product, quantity, total, and what is wrong with it (3A "Issue"). */
export function CartLineRow({
  line,
  businessUnitId,
  disabled,
  onQuantity,
  onNavigate,
}: {
  line: CartLine;
  businessUnitId: number;
  disabled: boolean;
  /** 0 removes the line. */
  onQuantity: (quantity: number) => void;
  onNavigate: () => void;
}) {
  const { t, formatPrice, formatNumber } = useI18n();
  // these two can only be removed; the others can be fixed with the quantity
  const onlyRemove = line.Issue === 'NOT_AVAILABLE' || line.Issue === 'SIZE_INVALID';
  const less = stepQuantity(line, -1);
  const stepButton =
    'grid size-8 place-items-center rounded-pill bg-surface text-foreground shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-40';

  return (
    <li className="flex gap-3.5 border-b border-border/70 py-4 last:border-b-0">
      <ApiImage
        path={line.ImageUrl}
        alt=""
        className={cn('size-18 shrink-0 rounded-inner bg-media object-contain p-1.5', line.Issue && 'opacity-60')}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {line.Issue === 'NOT_AVAILABLE' ? (
              <p className="line-clamp-2 text-sm leading-snug font-semibold">
                {line.ItemName || t('cart.unknownProduct')}
              </p>
            ) : (
              <Link
                href={routes.product(businessUnitId, line.ItemID)}
                onClick={onNavigate}
                className="line-clamp-2 text-sm leading-snug font-semibold transition-colors hover:text-primary"
              >
                {line.ItemName}
              </Link>
            )}
            <p className="mt-0.5 text-xs text-muted-foreground">
              {line.SizeName && <span>{t('cart.size', { size: line.SizeName })} · </span>}
              {line.Issue !== 'NOT_AVAILABLE' && (
                <span>
                  {formatPrice(line.Price)} {t('product.perUnit', { unit: line.UomName })}
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onQuantity(0)}
            aria-label={t('cart.remove', { name: line.ItemName })}
            className="-mt-1 -mr-1 grid size-8 shrink-0 place-items-center rounded-pill text-muted-foreground transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-40"
          >
            <Trash2 className="size-4" />
          </button>
        </div>

        {!onlyRemove && (
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-0.5 rounded-pill bg-surface-muted p-1 ring-1 ring-border/70">
              <button
                type="button"
                className={stepButton}
                disabled={disabled || less <= 0}
                onClick={() => onQuantity(less)}
                aria-label={t('product.decrease')}
              >
                <Minus className="size-3.5" />
              </button>
              <span className="min-w-9 text-center text-sm font-bold tabular-nums">{formatNumber(line.Quantity)}</span>
              <button
                type="button"
                className={stepButton}
                disabled={disabled || line.Issue === 'OUT_OF_STOCK' || line.Issue === 'STOCK_LIMIT'}
                onClick={() => onQuantity(stepQuantity(line, 1))}
                aria-label={t('product.increase')}
              >
                <Plus className="size-3.5" />
              </button>
            </div>
            <span className="font-bold text-price tabular-nums">{formatPrice(line.LineTotal)}</span>
          </div>
        )}

        {line.Issue && (
          <p className="flex items-start gap-1.5 text-xs leading-snug font-medium text-danger">
            <CircleAlert className="mt-px size-3.5 shrink-0" />
            {t(issueText[line.Issue])}
          </p>
        )}
      </div>
    </li>
  );
}
