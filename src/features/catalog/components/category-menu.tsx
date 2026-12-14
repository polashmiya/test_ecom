'use client';

import Link from 'next/link';
import { ChevronDown, ChevronRight, LayoutGrid } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { queryKeys, type ShopScope } from '@/lib/query/keys';
import { cn } from '@/lib/utils/cn';
import { fetchCategories } from '../api';
import { CategoryAvatar } from './category-avatar';

/**
 * "Shop by category" dropdown in the nav bar: categories on the left, the
 * hovered one's sub-categories on the right. Reads the same cached category
 * list as the side panel (3.3), so it adds no request.
 */
export function CategoryMenu({ scope }: { scope: ShopScope }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<number | null>(null);
  const { data } = useQuery({
    queryKey: queryKeys.categories(scope),
    queryFn: ({ signal }) => fetchCategories(scope, signal),
    // fetch only when opened; otherwise reuse what the page already loaded
    enabled: open,
  });
  const categories = data?.Categories ?? [];
  const active = categories.find((c) => c.CategoryID === activeId) ?? categories[0];
  const buId = scope.businessUnitId;

  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex h-12 items-center gap-2.5 text-[13px] font-bold tracking-wide text-foreground uppercase hover:text-primary"
      >
        <LayoutGrid className="size-4 text-primary" />
        {t('header.shopByCategory')}
        <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} />
      </button>

      {open && categories.length > 0 && (
        <div className="absolute top-full left-0 z-50 pt-1">
          <div className="flex w-[44rem] max-w-[92vw] animate-pop-in overflow-hidden rounded-card border border-border bg-surface shadow-popover">
            <ul className="max-h-[70vh] w-64 shrink-0 overflow-y-auto border-r border-border bg-surface-muted/60 py-2">
              {categories.map((category) => (
                <li key={category.CategoryID}>
                  <Link
                    href={routes.category(buId, category.CategoryID)}
                    onMouseEnter={() => setActiveId(category.CategoryID)}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-4 py-2 text-sm transition-colors',
                      active?.CategoryID === category.CategoryID
                        ? 'bg-surface font-semibold text-primary'
                        : 'hover:bg-surface',
                    )}
                  >
                    <CategoryAvatar name={category.CategoryName} imageUrl={category.ImageUrl} size="sm" />
                    <span className="min-w-0 flex-1 truncate">{category.CategoryName}</span>
                    {category.SubCategories.length > 0 && <ChevronRight className="size-4 text-muted-foreground" />}
                  </Link>
                </li>
              ))}
            </ul>
            {active && (
              <div className="min-w-0 flex-1 p-5">
                <Link
                  href={routes.category(buId, active.CategoryID)}
                  onClick={() => setOpen(false)}
                  className="mb-3 inline-flex items-center gap-1 text-base font-bold hover:text-primary"
                >
                  {active.CategoryName}
                  <ChevronRight className="size-4" />
                </Link>
                <ul className="grid grid-cols-2 gap-1">
                  {active.SubCategories.map((sub) => (
                    <li key={sub.SubCategoryID}>
                      <Link
                        href={routes.category(buId, active.CategoryID, sub.SubCategoryID)}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between gap-2 rounded-control px-3 py-2 text-sm text-foreground/85 hover:bg-primary-soft hover:text-primary"
                      >
                        <span className="truncate">{sub.SubCategoryName}</span>
                        <span className="text-[11px] text-muted-foreground tabular-nums">{sub.ProductCount}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
