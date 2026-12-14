'use client';

import Link from 'next/link';
import { ArrowRight, ChevronDown, ChevronRight, LayoutGrid, Store } from 'lucide-react';
import { useState } from 'react';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { Skeleton } from '@/components/ui/skeleton';
import { useShop } from '@/features/shop/shop-context';
import type { Category, CategoryList } from '../types';
import { CategoryAvatar } from './category-avatar';

/** What the item list currently shows; drives the highlighted line. */
export type PanelSelection =
  | { kind: 'home' }
  | { kind: 'all' }
  | { kind: 'category'; categoryId: number; subCategoryId?: number }
  | { kind: 'other' };

/**
 * "All Category" panel (S6): "All products" + categories, each with its image
 * (or initial) and its ProductCount (equal to the list's TotalCount). Order
 * exactly as the API returns it.
 *  - Desktop: hovering (or focusing) a category opens a flyout with its
 *    sub-categories, no click needed.
 *  - Phones: the panel collapses into a bar; a category's arrow expands its
 *    sub-categories inline (there is no hover on touch).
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

  return (
    // No overflow-hidden: the hover flyouts must be able to leave the panel.
    <aside className="card-surface lg:sticky lg:top-[calc(var(--spacing-header)+1.5rem)] lg:z-20">
      <button
        type="button"
        onClick={() => setMobileOpen((v) => !v)}
        aria-expanded={mobileOpen}
        className="flex w-full items-center gap-3 border-b border-border/70 px-4 py-4 text-left lg:pointer-events-none"
      >
        <span className="grid size-9 place-items-center rounded-control bg-primary text-primary-foreground shadow-glow">
          <LayoutGrid className="size-4" />
        </span>
        <span className="font-display text-lg font-semibold tracking-tight">{t('catalog.allCategory')}</span>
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

      <nav aria-label={t('catalog.allCategory')} className={cn('py-2 lg:block', !mobileOpen && 'hidden')}>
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
          <ul className="flex flex-col gap-0.5">
            <li>
              <Link
                href={routes.products(buId)}
                className={cn(rowClass(selection.kind === 'all'), 'py-2 pr-2.5 pl-2.5')}
                onClick={() => setMobileOpen(false)}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-pill bg-accent/15 text-accent">
                  <Store className="size-4" />
                </span>
                <span className="min-w-0 flex-1 truncate">{t('catalog.allProducts')}</span>
                {data && <Count value={data.TotalProductCount} active={selection.kind === 'all'} />}
              </Link>
            </li>
            {data?.Categories.map((category) => (
              <CategoryItem
                key={category.CategoryID}
                category={category}
                buId={buId}
                active={activeCategoryId === category.CategoryID}
                activeSubId={activeCategoryId === category.CategoryID ? activeSubId : undefined}
                open={!!expanded[category.CategoryID]}
                onToggle={(open) => setExpanded((e) => ({ ...e, [category.CategoryID]: open }))}
                onNavigate={() => setMobileOpen(false)}
              />
            ))}
          </ul>
        )}
      </nav>
    </aside>
  );
}

/** Rounded, inset row; the highlight sits on the whole row. */
function rowClass(active: boolean) {
  return cn(
    'mx-2 flex min-w-0 items-center gap-3 rounded-control text-left text-sm transition-colors',
    active ? 'bg-primary-soft font-semibold text-primary' : 'text-foreground/85',
  );
}

function Count({ value, active }: { value: number; active?: boolean }) {
  return (
    <span
      className={cn(
        'min-w-7 shrink-0 rounded-pill px-1.5 py-0.5 text-center text-[11px] font-semibold tabular-nums transition-colors',
        active ? 'bg-primary text-primary-foreground' : 'bg-surface-muted text-muted-foreground',
      )}
    >
      {value}
    </span>
  );
}

function CategoryItem({
  category,
  buId,
  active,
  activeSubId,
  open,
  onToggle,
  onNavigate,
}: {
  category: Category;
  buId: number;
  /** The list shows this category or one of its sub-categories. */
  active: boolean;
  activeSubId: number | undefined;
  /** Inline sub-list open (phones). */
  open: boolean;
  onToggle: (open: boolean) => void;
  onNavigate: () => void;
}) {
  const t = useT();
  const hasSubs = category.SubCategories.length > 0;
  const rowActive = active && !activeSubId;

  return (
    <li className="group/cat relative">
      <div
        className={cn(
          rowClass(rowActive),
          'items-stretch',
          !rowActive && 'group-hover/cat:bg-surface-muted group-hover/cat:text-foreground',
        )}
      >
        <Link
          href={routes.category(buId, category.CategoryID)}
          className="flex min-w-0 flex-1 items-center gap-3 py-2 pr-1 pl-2.5"
          onClick={() => {
            if (hasSubs) onToggle(true);
            else onNavigate();
          }}
        >
          <CategoryAvatar
            name={category.CategoryName}
            imageUrl={category.ImageUrl}
            className="transition-transform duration-300 group-hover/cat:scale-110"
          />
          <span className={cn('min-w-0 flex-1 truncate', active && 'font-semibold text-primary')}>
            {category.CategoryName}
          </span>
          <Count value={category.ProductCount} active={rowActive} />
        </Link>
        {hasSubs ? (
          <>
            {/* phones: tap to expand */}
            <button
              type="button"
              onClick={() => onToggle(!open)}
              aria-expanded={open}
              aria-label={t(open ? 'catalog.collapse' : 'catalog.expand', { name: category.CategoryName })}
              className="grid w-9 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-primary lg:hidden"
            >
              <ChevronRight className={cn('size-4 transition-transform duration-200', open && 'rotate-90')} />
            </button>
            {/* desktop: hover hint */}
            <span
              aria-hidden
              className="hidden w-8 shrink-0 place-items-center text-muted-foreground transition-[color,transform] duration-200 group-hover/cat:translate-x-0.5 group-hover/cat:text-primary lg:grid"
            >
              <ChevronRight className="size-4" />
            </span>
          </>
        ) : (
          <span className="w-9 shrink-0 lg:w-8" />
        )}
      </div>

      {/* phones: inline sub-categories */}
      {hasSubs && open && (
        <ul className="relative mx-2 my-1 animate-fade-in before:absolute before:inset-y-1 before:left-[1.4rem] before:w-px before:bg-border lg:hidden">
          {category.SubCategories.map((sub) => (
            <li key={sub.SubCategoryID}>
              <Link
                href={routes.category(buId, category.CategoryID, sub.SubCategoryID)}
                onClick={onNavigate}
                className={cn(
                  'group relative flex items-center gap-3 rounded-control py-2 pr-9 pl-[1.15rem] text-[13px] transition-colors',
                  activeSubId === sub.SubCategoryID
                    ? 'font-semibold text-primary'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'relative size-2 shrink-0 rounded-pill ring-4 ring-surface transition-colors',
                    activeSubId === sub.SubCategoryID ? 'bg-primary' : 'bg-border group-hover:bg-primary/60',
                  )}
                />
                <span className="min-w-0 flex-1 truncate">{sub.SubCategoryName}</span>
                <span className="text-[11px] tabular-nums">{sub.ProductCount}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* desktop: flyout on hover / keyboard focus. pl-3 bridges the gap so the pointer never "falls off". */}
      {hasSubs && (
        <div className="absolute -top-2 left-full z-30 hidden pl-3 lg:group-focus-within/cat:block lg:group-hover/cat:block">
          <div className="w-72 animate-pop-in rounded-card bg-surface p-2 shadow-popover ring-1 ring-border/70">
            <Link
              href={routes.category(buId, category.CategoryID)}
              className="group/head flex items-center gap-3 rounded-control bg-soft-well p-3"
            >
              <CategoryAvatar name={category.CategoryName} imageUrl={category.ImageUrl} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-base font-semibold tracking-tight">
                  {category.CategoryName}
                </span>
                <span className="text-[11px] font-medium text-muted-foreground">
                  {category.ProductCount === 1
                    ? t('catalog.itemCountOne')
                    : t('catalog.itemCount', { count: category.ProductCount })}
                </span>
              </span>
              <span className="grid size-8 place-items-center rounded-pill bg-surface text-primary shadow-sm transition-transform group-hover/head:translate-x-0.5">
                <ArrowRight className="size-3.5" />
              </span>
            </Link>
            <ul className="mt-1.5 flex max-h-[60vh] flex-col gap-0.5 overflow-y-auto">
              {category.SubCategories.map((sub) => {
                const subActive = activeSubId === sub.SubCategoryID;
                return (
                  <li key={sub.SubCategoryID}>
                    <Link
                      href={routes.category(buId, category.CategoryID, sub.SubCategoryID)}
                      aria-current={subActive ? 'page' : undefined}
                      className={cn(
                        'group/sub flex items-center gap-2.5 rounded-control px-3 py-2.5 text-[13px] transition-colors',
                        subActive
                          ? 'bg-primary-soft font-semibold text-primary'
                          : 'text-foreground/80 hover:bg-surface-muted hover:text-foreground',
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          'size-1.5 shrink-0 rounded-pill transition-colors',
                          subActive ? 'bg-primary' : 'bg-border group-hover/sub:bg-primary',
                        )}
                      />
                      <span className="min-w-0 flex-1 truncate">{sub.SubCategoryName}</span>
                      <span className="text-[11px] text-muted-foreground tabular-nums">{sub.ProductCount}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </li>
  );
}
