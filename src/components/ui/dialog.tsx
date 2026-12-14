'use client';

import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { Button } from './button';

interface DialogProps {
  open: boolean;
  /** Called on Esc, backdrop click or the close button. Omit to make the dialog non-dismissable. */
  onClose?: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
  /** Element id for aria-labelledby. */
  labelId?: string;
  /** 'center' (default) or 'sheet': slides up from the bottom edge, for phones. */
  variant?: 'center' | 'sheet';
}

/**
 * Modal built on the native <dialog>: focus trap, Esc and top layer come from
 * the browser. Used for the branch picker, the pop-up banner and (as a
 * bottom sheet) the phone category list.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
  labelId,
  variant = 'center',
}: DialogProps) {
  const sheet = variant === 'sheet';
  const ref = useRef<HTMLDialogElement>(null);
  const t = useT();
  const autoId = useId();
  const titleId = labelId ?? autoId;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose?.();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
      className={cn(
        'max-w-none overflow-visible bg-transparent p-0 text-foreground',
        sheet
          ? 'mx-0 mt-auto mb-0 max-h-none w-full open:animate-sheet-up'
          : 'm-auto w-[min(32rem,calc(100%-2rem))] open:animate-pop-in',
        className,
      )}
    >
      <div
        className={cn(
          'relative overflow-y-auto bg-surface shadow-popover ring-1 ring-border/70',
          sheet
            ? 'max-h-[85dvh] rounded-t-hero px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))]'
            : 'max-h-[85dvh] rounded-hero p-6 sm:p-8',
        )}
      >
        {/* sheet grab handle */}
        {sheet && <span aria-hidden className="mx-auto mb-4 block h-1 w-10 rounded-pill bg-border" />}
        {/* thin brand line along the top edge */}
        <span aria-hidden className="absolute inset-x-10 top-0 h-px hairline-accent" />
        {onClose && (
          <Button
            variant="ghost"
            size="icon-sm"
            shape="pill"
            className={cn(
              'absolute right-4 bg-surface-muted text-muted-foreground hover:text-foreground',
              sheet ? 'top-6' : 'top-4',
            )}
            onClick={onClose}
            aria-label={t('common.close')}
          >
            <X />
          </Button>
        )}
        <h2 id={titleId} className="pr-10 font-display text-[1.4rem] leading-tight font-semibold tracking-tight">
          {title}
        </h2>
        {description && <div className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</div>}
        {children && <div className="mt-6">{children}</div>}
        {footer && <div className="mt-7 flex flex-wrap justify-end gap-2.5">{footer}</div>}
      </div>
    </dialog>
  );
}
