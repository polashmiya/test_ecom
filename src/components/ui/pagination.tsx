'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { buttonVariants } from './button';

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
    cn(
      buttonVariants({ variant: active ? 'primary' : 'outline', size: 'icon', shape: 'pill' }),
      'size-11 tabular-nums',
    );

  return (
    <nav
      aria-label={t('catalog.pagination')}
      className={cn('flex flex-wrap items-center justify-center gap-2', className)}
    >
      {page > 1 ? (
        <Link href={hrefForPage(page - 1)} className={item()} aria-label={t('catalog.previousPage')} scroll>
          <ChevronLeft />
        </Link>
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
          <Link
            key={p}
            href={hrefForPage(p)}
            className={item(p === page)}
            aria-label={t('catalog.pageNumber', { number: p })}
            aria-current={p === page ? 'page' : undefined}
          >
            {p}
          </Link>
        ),
      )}
      {page < totalPages ? (
        <Link href={hrefForPage(page + 1)} className={item()} aria-label={t('catalog.nextPage')}>
          <ChevronRight />
        </Link>
      ) : (
        <span className={cn(item(), 'opacity-40')} aria-hidden>
          <ChevronRight />
        </span>
      )}
    </nav>
  );
}
