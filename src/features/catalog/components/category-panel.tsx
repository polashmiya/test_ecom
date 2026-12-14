'use client';

import Link from 'next/link';
import { ArrowRight, ChevronDown, ChevronRight, LayoutGrid, Store } from 'lucide-react';
import { useRef, useState, type FocusEvent, type MouseEvent, type ReactNode } from 'react';
import { routes } from '@/config/routes';
import { useI18n } from '@/i18n/i18n-provider';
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

/** Tailwind's `lg` breakpoint: from here the panel is a sidebar with hover flyouts. */
const desktopQuery = '(min-width: 64rem)';

/**
 * Category sidebar (S6): "All products" + categories in API order, each with
 * its picture and ProductCount.
 *  - Desktop: hovering (or focusing) a category opens a flyout with its
 *    sub-categories, no click needed. The list scrolls inside the panel, so the
 *    sticky sidebar never runs off screen; the flyout is positioned next to the
 *    hovered row (outside the scroll area, so it is never clipped).
 *  - Phones: a bar that opens the list; a category's arrow expands its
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
  const { t, formatNumber } = useI18n();
  const { businessUnit } = useShop();
  const buId = businessUnit.BusinessUnitID;
  const activeCategoryId = selection.kind === 'category' ? selection.categoryId : null;
  const activeSubId = selection.kind === 'category' ? selection.subCategoryId : undefined;

  const asideRef = useRef<HTMLElement>(null);
  const [flyout, setFlyout] = useState<{ categoryId: number; top: number } | null>(null);
  const [expanded, setExpanded] = useState<Record<number, boolean>>(() =>
    activeCategoryId ? { [activeCategoryId]: true } : {},
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeCategory = data?.Categories.find((c) => c.CategoryID === activeCategoryId);
  const activeSub = activeCategory?.SubCategories.find((s) => s.SubCategoryID === activeSubId);
  const flyoutCategory = data?.Categories.find((c) => c.CategoryID === flyout?.categoryId);
  const currentLabel =
    selection.kind === 'all'
      ? t('catalog.allProducts')
      : activeCategory
        ? [activeCategory.CategoryName, activeSub?.SubCategoryName].filter(Boolean).join(' › ')
        : '';

  /** Opens the flyout next to `row` (desktop, categories with sub-categories only). */
  const showFlyout = (category: Category, row: HTMLElement) => {
    const aside = asideRef.current;
    if (!aside || category.SubCategories.length === 0 || !window.matchMedia(desktopQuery).matches) {
      setFlyout(null);
      return;
    }
    const top = row.getBoundingClientRect().top - aside.getBoundingClientRect().top;
    setFlyout({ categoryId: category.CategoryID, top });
  };
  const closeFlyout = () => setFlyout(null);
  const onBlur = (event: FocusEvent) => {
    if (!asideRef.current?.contains(event.relatedTarget as Node | null)) closeFlyout();
  };
  const closeAll = () => {
    closeFlyout();
    setMobileOpen(false);
  };

  return (
    <aside
      ref={asideRef}
      onMouseLeave={closeFlyout}
      onBlur={onBlur}
      onKeyDown={(event) => event.key === 'Escape' && closeFlyout()}
      className="relative card-surface lg:sticky lg:top-[calc(var(--spacing-header)+1.5rem)] lg:z-20"
    >
      <button
        type="button"
        onClick={() => setMobileOpen((v) => !v)}
        aria-expanded={mobileOpen}
        className="flex w-full items-center gap-2.5 px-4 py-3.5 text-left lg:pointer-events-none"
      >
        <LayoutGrid className="size-4 shrink-0 text-primary" />
        <span className="text-[15px] font-semibold">{t('catalog.allCategory')}</span>
        {currentLabel && (
          <span className="ml-auto max-w-[50%] truncate text-xs text-muted-foreground lg:hidden">{currentLabel}</span>
        )}
        {data && (
          <span className="ml-auto hidden text-xs text-muted-foreground tabular-nums lg:inline">
            {formatNumber(data.Categories.length)}
          </span>
        )}
        <ChevronDown
          className={cn(
            'size-4 shrink-0 text-muted-foreground transition-transform lg:hidden',
            !currentLabel && 'ml-auto',
            mobileOpen && 'rotate-180',
          )}
        />
      </button>

      <nav
        aria-label={t('catalog.allCategory')}
        onScroll={closeFlyout}
        className={cn(
          'border-t border-border/70 p-2 lg:block',
          'lg:max-h-[calc(100dvh-var(--spacing-header)-8rem)] lg:scrollbar-thin lg:overflow-y-auto',
          !mobileOpen && 'hidden',
        )}
      >
        {isLoading && !data ? (
          <div className="flex flex-col gap-2 p-1">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="flex items-center gap-3 px-2 py-1.5">
                <Skeleton className="size-8 rounded-control" />
                <Skeleton className="h-3.5 flex-1" />
              </div>
            ))}
          </div>
        ) : (
          <ul className="flex flex-col gap-0.5">
            <li>
              <Row active={selection.kind === 'all'}>
                <Link
                  href={routes.products(buId)}
                  onClick={closeAll}
                  onMouseEnter={closeFlyout}
                  onFocus={closeFlyout}
                  className={linkClass}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-control bg-accent/15 text-accent">
                    <Store className="size-4" />
                  </span>
                  <RowLabel active={selection.kind === 'all'}>{t('catalog.allProducts')}</RowLabel>
                  {data && <RowCount>{formatNumber(data.TotalProductCount)}</RowCount>}
                </Link>
                <span className="w-7 shrink-0" />
              </Row>
            </li>
            <li aria-hidden className="mx-3 my-1.5 h-px bg-border/70" />

            {data?.Categories.map((category) => {
              const hasSubs = category.SubCategories.length > 0;
              const inside = activeCategoryId === category.CategoryID;
              const open = hasSubs && !!expanded[category.CategoryID];
              return (
                <li key={category.CategoryID}>
                  <Row
                    active={inside}
                    hovered={flyout?.categoryId === category.CategoryID}
                    onMouseEnter={(event) => showFlyout(category, event.currentTarget)}
                  >
                    <Link
                      href={routes.category(buId, category.CategoryID)}
                      onFocus={(event) => showFlyout(category, event.currentTarget.parentElement!)}
                      onClick={() => {
                        closeFlyout();
                        if (hasSubs) setExpanded((e) => ({ ...e, [category.CategoryID]: true }));
                        else setMobileOpen(false);
                      }}
                      className={linkClass}
                    >
                      <CategoryAvatar
                        name={category.CategoryName}
                        imageUrl={category.ImageUrl}
                        size="sm"
                        className="size-8 rounded-control ring-1 ring-border/60"
                      />
                      <RowLabel active={inside}>{category.CategoryName}</RowLabel>
                      <RowCount>{formatNumber(category.ProductCount)}</RowCount>
                    </Link>
                    {hasSubs ? (
                      <>
                        {/* phones: tap to expand */}
                        <button
                          type="button"
                          onClick={() => setExpanded((e) => ({ ...e, [category.CategoryID]: !open }))}
                          aria-expanded={open}
                          aria-label={t(open ? 'catalog.collapse' : 'catalog.expand', { name: category.CategoryName })}
                          className="grid w-10 shrink-0 place-items-center self-stretch text-muted-foreground lg:hidden"
                        >
                          <ChevronRight
                            className={cn('size-4 transition-transform duration-200', open && 'rotate-90')}
                          />
                        </button>
                        {/* desktop: hover hint */}
                        <ChevronRight
                          aria-hidden
                          className="mr-2 hidden size-4 shrink-0 text-muted-foreground/70 transition-[color,transform] duration-200 group-hover/row:translate-x-0.5 group-hover/row:text-primary lg:block"
                        />
                      </>
                    ) : (
                      <span className="w-10 shrink-0 lg:w-6" />
                    )}
                  </Row>

                  {/* phones: inline sub-categories */}
                  {open && (
                    <ul className="my-1 ml-[2.6rem] flex animate-fade-in flex-col border-l border-border/80 pl-2 lg:hidden">
                      {category.SubCategories.map((sub) => (
                        <li key={sub.SubCategoryID}>
                          <Link
                            href={routes.category(buId, category.CategoryID, sub.SubCategoryID)}
                            onClick={closeAll}
                            className={cn(
                              'flex items-center gap-2 rounded-control px-2.5 py-2 text-[13px] transition-colors',
                              activeSubId === sub.SubCategoryID
                                ? 'bg-primary-soft font-semibold text-primary'
                                : 'text-muted-foreground hover:text-foreground',
                            )}
                          >
                            <span className="min-w-0 flex-1 truncate">{sub.SubCategoryName}</span>
                            <span className="text-[11px] tabular-nums">{formatNumber(sub.ProductCount)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      {/* desktop flyout; pl-3 bridges the gap so the pointer never "falls off" */}
      {flyoutCategory && flyout && (
        <div className="absolute left-full z-30 hidden pl-3 lg:block" style={{ top: Math.max(0, flyout.top - 8) }}>
          <Flyout
            category={flyoutCategory}
            buId={buId}
            activeSubId={activeCategoryId === flyoutCategory.CategoryID ? activeSubId : undefined}
            onNavigate={closeFlyout}
          />
        </div>
      )}
    </aside>
  );
}

const linkClass = 'flex min-w-0 flex-1 items-center gap-3 py-1.5 pl-2.5';

/** One sidebar line: tinted when active, with a slim accent bar on its left edge. */
function Row({
  active,
  hovered,
  onMouseEnter,
  children,
}: {
  active: boolean;
  hovered?: boolean;
  onMouseEnter?: (event: MouseEvent<HTMLDivElement>) => void;
  children: ReactNode;
}) {
  return (
    <div
      onMouseEnter={onMouseEnter}
      className={cn(
        'group/row relative flex min-h-11 items-center rounded-control transition-colors',
        active ? 'bg-primary-soft' : hovered ? 'bg-surface-muted' : 'hover:bg-surface-muted',
      )}
    >
      {active && <span aria-hidden className="absolute inset-y-2 left-0 w-[3px] rounded-r-pill bg-primary" />}
      {children}
    </div>
  );
}

function RowLabel({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span
      className={cn(
        'min-w-0 flex-1 truncate text-sm',
        active ? 'font-semibold text-primary' : 'font-medium text-foreground/85 group-hover/row:text-foreground',
      )}
    >
      {children}
    </span>
  );
}

function RowCount({ children }: { children: ReactNode }) {
  return <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{children}</span>;
}

/** Sub-categories of the hovered category: header link + list (two columns when long). */
function Flyout({
  category,
  buId,
  activeSubId,
  onNavigate,
}: {
  category: Category;
  buId: number;
  activeSubId: number | undefined;
  onNavigate: () => void;
}) {
  const { t, formatNumber } = useI18n();
  const wide = category.SubCategories.length > 8;

  return (
    <div
      className={cn(
        'animate-pop-in rounded-card bg-surface p-2 shadow-popover ring-1 ring-border/70',
        wide ? 'w-[32rem]' : 'w-72',
      )}
    >
      <div className="flex items-center gap-3 border-b border-border/70 px-2.5 pt-1.5 pb-3">
        <CategoryAvatar
          name={category.CategoryName}
          imageUrl={category.ImageUrl}
          className="size-10 rounded-control ring-1 ring-border/60"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-semibold tracking-tight">{category.CategoryName}</p>
          <p className="text-[11px] text-muted-foreground">
            {category.ProductCount === 1
              ? t('catalog.itemCountOne')
              : t('catalog.itemCount', { count: formatNumber(category.ProductCount) })}
          </p>
        </div>
        <Link
          href={routes.category(buId, category.CategoryID)}
          onClick={onNavigate}
          className="group/all inline-flex shrink-0 items-center gap-1 rounded-pill bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          {t('catalog.viewAll')}
          <ArrowRight className="size-3.5 transition-transform group-hover/all:translate-x-0.5" />
        </Link>
      </div>
      <ul className={cn('mt-1.5 grid max-h-[60vh] scrollbar-thin gap-0.5 overflow-y-auto', wide && 'grid-cols-2')}>
        {category.SubCategories.map((sub) => {
          const active = activeSubId === sub.SubCategoryID;
          return (
            <li key={sub.SubCategoryID}>
              <Link
                href={routes.category(buId, category.CategoryID, sub.SubCategoryID)}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2.5 rounded-control px-2.5 py-2 text-[13px] transition-colors',
                  active
                    ? 'bg-primary-soft font-semibold text-primary'
                    : 'text-foreground/80 hover:bg-surface-muted hover:text-foreground',
                )}
              >
                <CategoryAvatar
                  name={sub.SubCategoryName}
                  imageUrl={sub.ImageUrl}
                  size="sm"
                  className="rounded-[0.5rem]"
                />
                <span className="min-w-0 flex-1 truncate">{sub.SubCategoryName}</span>
                <span className="text-[11px] text-muted-foreground tabular-nums">{formatNumber(sub.ProductCount)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
