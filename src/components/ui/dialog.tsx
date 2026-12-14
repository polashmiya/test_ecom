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
}

/**
 * Modal built on the native <dialog>: focus trap, Esc and top layer come from
 * the browser. Used for the branch picker and the pop-up banner.
 */
export function Dialog({ open, onClose, title, description, children, footer, className, labelId }: DialogProps) {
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
        'm-auto w-[min(32rem,calc(100%-2rem))] max-w-none overflow-visible bg-transparent p-0 text-foreground open:animate-pop-in',
        className,
      )}
    >
      <div className="relative max-h-[85dvh] overflow-y-auto rounded-hero bg-surface p-6 shadow-popover ring-1 ring-border/70 sm:p-8">
        {/* thin brand line along the top edge */}
        <span aria-hidden className="absolute inset-x-10 top-0 h-px hairline-accent" />
        {onClose && (
          <Button
            variant="ghost"
            size="icon-sm"
            shape="pill"
            className="absolute top-4 right-4 bg-surface-muted text-muted-foreground hover:text-foreground"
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
