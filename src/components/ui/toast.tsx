'use client';

import { Check, CircleAlert, X } from 'lucide-react';
import { useEffect } from 'react';
import { create } from 'zustand';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';

interface ToastContent {
  tone: 'success' | 'danger';
  text: string;
  action?: { label: string; onClick: () => void };
}

interface ToastState {
  toast: (ToastContent & { id: number }) | null;
  show: (toast: ToastContent) => void;
  hide: () => void;
}

const VISIBLE_MS = 4000;

/** One short message at a time, e.g. "Added to cart". A new one replaces the old one. */
export const useToast = create<ToastState>()((set) => ({
  toast: null,
  show: (toast) => set((state) => ({ toast: { ...toast, id: (state.toast?.id ?? 0) + 1 } })),
  hide: () => set({ toast: null }),
}));

/** Shows the current toast. Mounted once in the app shell, above the phone tab bar. */
export function ToastHost() {
  const t = useT();
  const { toast, hide } = useToast();
  const id = toast?.id;

  useEffect(() => {
    if (id === undefined) return;
    const timer = setTimeout(hide, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [id, hide]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 md:bottom-8"
    >
      {toast && (
        <div
          key={toast.id}
          className="pointer-events-auto flex max-w-full animate-rise items-center gap-3 rounded-card bg-foreground py-2 pr-2 pl-3 text-sm font-medium text-background shadow-popover"
        >
          <span
            className={cn(
              'grid size-6 shrink-0 place-items-center rounded-pill [&_svg]:size-3.5',
              toast.tone === 'success' ? 'bg-success text-background' : 'bg-danger text-background',
            )}
          >
            {toast.tone === 'success' ? <Check strokeWidth={3} /> : <CircleAlert />}
          </span>
          <span className="min-w-0">{toast.text}</span>
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                toast.action?.onClick();
                hide();
              }}
              className="shrink-0 rounded-control bg-background/15 px-3 py-1.5 text-[13px] font-semibold transition-colors hover:bg-background/25"
            >
              {toast.action.label}
            </button>
          )}
          <button
            type="button"
            onClick={hide}
            aria-label={t('common.close')}
            className="grid size-7 shrink-0 place-items-center rounded-pill transition-colors hover:bg-background/15"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
