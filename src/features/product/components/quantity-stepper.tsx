'use client';

import { Minus, Plus } from 'lucide-react';
import { useI18n } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';

/**
 * Quantity stepper (S7). Whole numbers, or `step` increments for items sold by
 * weight / length (`AllowDecimalQuantity`). There is no stock number, so no upper limit.
 */
export function QuantityStepper({
  value,
  step,
  onChange,
  disabled,
  unit,
}: {
  value: number;
  step: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  unit?: string | null;
}) {
  const { t, formatNumber } = useI18n();
  const round = (n: number) => Math.round(n * 1000) / 1000;
  const min = step;

  return (
    <div className="flex items-center gap-3">
      <div
        className={cn(
          'inline-flex h-12 items-center gap-1 rounded-pill bg-surface-muted p-1 ring-1 ring-border/70',
          disabled && 'pointer-events-none opacity-45',
        )}
      >
        <button
          type="button"
          disabled={disabled || value <= min}
          onClick={() => onChange(round(Math.max(min, value - step)))}
          aria-label={t('product.decrease')}
          className="grid size-10 place-items-center rounded-pill bg-surface text-foreground shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-40 disabled:hover:bg-surface disabled:hover:text-foreground"
        >
          <Minus className="size-4" />
        </button>
        <output
          aria-live="polite"
          aria-label={t('product.quantity')}
          className="min-w-14 text-center text-base font-bold tabular-nums"
        >
          {formatNumber(value)}
        </output>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(round(value + step))}
          aria-label={t('product.increase')}
          className="grid size-10 place-items-center rounded-pill bg-surface text-foreground shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-40 disabled:hover:bg-surface disabled:hover:text-foreground"
        >
          <Plus className="size-4" />
        </button>
      </div>
      {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
    </div>
  );
}
