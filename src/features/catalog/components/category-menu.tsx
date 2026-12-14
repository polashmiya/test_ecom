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
        className="flex h-10 items-center gap-2.5 rounded-pill bg-primary pr-3.5 pl-4 text-[13px] font-semibold text-primary-foreground shadow-glow transition-colors hover:bg-primary-hover"
      >
        <LayoutGrid className="size-4" />
        {t('header.shopByCategory')}
        <ChevronDown className={cn('size-4 opacity-80 transition-transform duration-200', open && 'rotate-180')} />
      </button>

      {open && categories.length > 0 && (
        <div className="absolute top-full left-0 z-50 pt-2.5">
          <div className="flex w-[46rem] max-w-[92vw] animate-pop-in overflow-hidden rounded-card bg-surface shadow-popover ring-1 ring-border/70">
            <ul className="max-h-[70vh] w-64 shrink-0 overflow-y-auto border-r border-border/70 bg-surface-muted/50 p-2">
              {categories.map((category) => (
                <li key={category.CategoryID}>
                  <Link
                    href={routes.category(buId, category.CategoryID)}
                    onMouseEnter={() => setActiveId(category.CategoryID)}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'flex items-center gap-3 rounded-control px-3 py-2 text-sm transition-colors',
                      active?.CategoryID === category.CategoryID
                        ? 'bg-surface font-semibold text-primary shadow-card'
                        : 'hover:bg-surface/70',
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
              <div className="min-w-0 flex-1 p-6">
                <Link
                  href={routes.category(buId, active.CategoryID)}
                  onClick={() => setOpen(false)}
                  className="mb-4 inline-flex items-center gap-1.5 font-display text-xl font-semibold tracking-tight hover:text-primary"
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
                        className="group flex items-center justify-between gap-2 rounded-control px-3 py-2.5 text-sm text-foreground/85 transition-colors hover:bg-primary-soft hover:text-primary"
                      >
                        <span className="truncate">{sub.SubCategoryName}</span>
                        <span className="rounded-pill bg-surface-muted px-2 py-0.5 text-[11px] text-muted-foreground tabular-nums group-hover:bg-surface">
                          {sub.ProductCount}
                        </span>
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
