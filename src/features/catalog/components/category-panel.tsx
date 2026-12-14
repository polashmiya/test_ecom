'use client';

import Link from 'next/link';
import { ChevronDown, ChevronRight, LayoutGrid, Store } from 'lucide-react';
import { useState } from 'react';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { Skeleton } from '@/components/ui/skeleton';
import { useShop } from '@/features/shop/shop-context';
import type { CategoryList } from '../types';
import { CategoryAvatar } from './category-avatar';

/** What the item list currently shows; drives the highlighted line. */
export type PanelSelection =
  | { kind: 'home' }
  | { kind: 'all' }
  | { kind: 'category'; categoryId: number; subCategoryId?: number }
  | { kind: 'other' };

/**
 * "All Category" panel (S6): "All products" + categories, each with its image
 * (or initial), its ProductCount (equal to the list's TotalCount) and an arrow
 * that opens its sub-categories. Order exactly as the API returns it.
 * On phones it collapses into a bar that shows the current selection.
 */
export function CategoryPanel({
  data,
  selection,
  isLoading,
}: {
  data: CategoryList | undefined;
  selection: PanelSelection;
  isLoading?: boolean;
}) {
  const t = useT();
  const { businessUnit } = useShop();
  const buId = businessUnit.BusinessUnitID;
  const activeCategoryId = selection.kind === 'category' ? selection.categoryId : null;
  const activeSubId = selection.kind === 'category' ? selection.subCategoryId : undefined;
  const [expanded, setExpanded] = useState<Record<number, boolean>>(() =>
    activeCategoryId ? { [activeCategoryId]: true } : {},
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeCategory = data?.Categories.find((c) => c.CategoryID === activeCategoryId);
  const activeSub = activeCategory?.SubCategories.find((s) => s.SubCategoryID === activeSubId);
  const currentLabel =
    selection.kind === 'all'
      ? t('catalog.allProducts')
      : activeCategory
        ? [activeCategory.CategoryName, activeSub?.SubCategoryName].filter(Boolean).join(' › ')
        : '';

  const count = (value: number, active: boolean) => (
    <span
      className={cn(
        'min-w-7 shrink-0 rounded-pill px-1.5 py-0.5 text-center text-[11px] font-semibold tabular-nums transition-colors',
        active ? 'bg-primary text-primary-foreground' : 'bg-surface-muted text-muted-foreground',
      )}
    >
      {value}
    </span>
  );

  const rowClass = (active: boolean) =>
    cn(
      'relative flex min-w-0 flex-1 items-center gap-3 py-2.5 pr-2 pl-4 text-left text-sm transition-colors',
      'before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-r-pill before:transition-colors',
      active
        ? 'bg-primary-soft/70 font-semibold text-primary before:bg-primary'
        : 'text-foreground/90 before:bg-transparent hover:bg-surface-muted hover:text-primary',
    );

  return (
    <aside className="overflow-hidden rounded-card border border-border bg-surface lg:sticky lg:top-[calc(var(--spacing-header)+1rem)]">
      <button
        type="button"
        onClick={() => setMobileOpen((v) => !v)}
        aria-expanded={mobileOpen}
        className="flex w-full items-center gap-2.5 border-b border-border px-4 py-3.5 text-left lg:pointer-events-none"
      >
        <span className="grid size-7 place-items-center rounded-control bg-primary text-primary-foreground">
          <LayoutGrid className="size-3.5" />
        </span>
        <span className="text-[13px] font-bold tracking-wide uppercase">{t('catalog.allCategory')}</span>
        {currentLabel && (
          <span className="ml-auto max-w-[45%] truncate text-xs text-muted-foreground lg:hidden">{currentLabel}</span>
        )}
        <ChevronDown
          className={cn(
            'size-4 shrink-0 text-muted-foreground transition-transform lg:hidden',
            !currentLabel && 'ml-auto',
            mobileOpen && 'rotate-180',
          )}
        />
      </button>

      <nav aria-label={t('catalog.allCategory')} className={cn('py-1.5 lg:block', !mobileOpen && 'hidden')}>
        {isLoading && !data ? (
          <div className="flex flex-col gap-3 p-4">
            {Array.from({ length: 7 }, (_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-pill" />
                <Skeleton className="h-4 flex-1" />
              </div>
            ))}
          </div>
        ) : (
          <ul>
            <li>
              <Link
                href={routes.products(buId)}
                className={rowClass(selection.kind === 'all')}
                onClick={() => setMobileOpen(false)}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-pill bg-accent/15 text-accent">
                  <Store className="size-4" />
                </span>
                <span className="min-w-0 flex-1 truncate">{t('catalog.allProducts')}</span>
                {data && count(data.TotalProductCount, selection.kind === 'all')}
              </Link>
            </li>
            {data?.Categories.map((category) => {
              const hasSubs = category.SubCategories.length > 0;
              const open = hasSubs && !!expanded[category.CategoryID];
              const isActive = activeCategoryId === category.CategoryID && !activeSubId;
              const inside = activeCategoryId === category.CategoryID;
              return (
                <li key={category.CategoryID}>
                  <div className="flex items-stretch">
                    <Link
                      href={routes.category(buId, category.CategoryID)}
                      className={rowClass(isActive)}
                      onClick={() => {
                        if (hasSubs) setExpanded((e) => ({ ...e, [category.CategoryID]: true }));
                        else setMobileOpen(false);
                      }}
                    >
                      <CategoryAvatar name={category.CategoryName} imageUrl={category.ImageUrl} />
                      <span className={cn('min-w-0 flex-1 truncate', inside && 'font-semibold text-primary')}>
                        {category.CategoryName}
                      </span>
                      {count(category.ProductCount, isActive)}
                    </Link>
                    {hasSubs ? (
                      <button
                        type="button"
                        onClick={() => setExpanded((e) => ({ ...e, [category.CategoryID]: !open }))}
                        aria-expanded={open}
                        aria-label={t(open ? 'catalog.collapse' : 'catalog.expand', { name: category.CategoryName })}
                        className="grid w-9 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-primary"
                      >
                        <ChevronRight className={cn('size-4 transition-transform duration-200', open && 'rotate-90')} />
                      </button>
                    ) : (
                      <span className="w-9 shrink-0" />
                    )}
                  </div>
                  {open && (
                    <ul className="animate-fade-in pb-1.5">
                      {category.SubCategories.map((sub) => {
                        const subActive = activeSubId === sub.SubCategoryID;
                        return (
                          <li key={sub.SubCategoryID}>
                            <Link
                              href={routes.category(buId, category.CategoryID, sub.SubCategoryID)}
                              onClick={() => setMobileOpen(false)}
                              className={cn(
                                'group flex items-center gap-3 py-2 pr-11 pl-[1.6rem] text-[13px] transition-colors',
                                subActive ? 'font-semibold text-primary' : 'text-muted-foreground hover:text-primary',
                              )}
                            >
                              <span
                                aria-hidden
                                className={cn(
                                  'ml-3 size-1.5 shrink-0 rounded-pill transition-colors',
                                  subActive ? 'bg-primary' : 'bg-border group-hover:bg-primary',
                                )}
                              />
                              <span className="min-w-0 flex-1 truncate">{sub.SubCategoryName}</span>
                              <span className="text-[11px] tabular-nums">{sub.ProductCount}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </nav>
    </aside>
  );
}
