'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { buttonVariants } from './button';
import { SmoothLink } from './smooth-link';

/** Page numbers with ellipses: 1 … 4 5 6 … 12 */
function pageWindow(page: number, totalPages: number): (number | 'gap')[] {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const result: (number | 'gap')[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push('gap');
    result.push(p);
  });
  return result;
}

export function Pagination({
  page,
  totalPages,
  hrefForPage,
  className,
}: {
  page: number;
  totalPages: number;
  hrefForPage: (page: number) => string;
  className?: string;
}) {
  const t = useT();
  if (totalPages <= 1) return null;

  const item = (active?: boolean) =>
    cn(buttonVariants({ variant: active ? 'primary' : 'outline', size: 'icon' }), 'size-11 tabular-nums');

  return (
    <nav
      aria-label={t('catalog.pagination')}
      className={cn('flex flex-wrap items-center justify-center gap-2', className)}
    >
      {page > 1 ? (
        <SmoothLink href={hrefForPage(page - 1)} className={item()} aria-label={t('catalog.previousPage')}>
          <ChevronLeft />
        </SmoothLink>
      ) : (
        <span className={cn(item(), 'opacity-40')} aria-hidden>
          <ChevronLeft />
        </span>
      )}
      {pageWindow(page, totalPages).map((p, i) =>
        p === 'gap' ? (
          <span key={`gap-${i}`} className="px-1 text-muted-foreground" aria-hidden>
            …
          </span>
        ) : (
          <SmoothLink
            key={p}
            href={hrefForPage(p)}
            className={item(p === page)}
            aria-label={t('catalog.pageNumber', { number: p })}
            aria-current={p === page ? 'page' : undefined}
          >
            {p}
          </SmoothLink>
        ),
      )}
      {page < totalPages ? (
        <SmoothLink href={hrefForPage(page + 1)} className={item()} aria-label={t('catalog.nextPage')}>
          <ChevronRight />
        </SmoothLink>
      ) : (
        <span className={cn(item(), 'opacity-40')} aria-hidden>
          <ChevronRight />
        </span>
      )}
    </nav>
  );
}
