'use client';

import { ChevronDown, ChevronRight, LayoutGrid } from 'lucide-react';
import { useState } from 'react';
import { routes } from '@/config/routes';
import { useI18n } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { SmoothLink } from '@/components/ui/smooth-link';
import { Skeleton } from '@/components/ui/skeleton';
import { useShop } from '@/features/shop/shop-context';
import type { CategoryList } from '../types';
import { CategoryColumns } from './category-columns';
import { CategoryIcon } from './category-icon';

/** What the item list currently shows; drives the highlighted line. */
export type PanelSelection =
  | { kind: 'home' }
  | { kind: 'all' }
  | { kind: 'category'; categoryId: number; subCategoryId?: number }
  | { kind: 'other' };

interface CategoryPanelProps {
  data: CategoryList | undefined;
  selection: PanelSelection;
  isLoading?: boolean;
}

/**
 * Category sidebar (S6): "All products" + categories in API order with their
 * ProductCount. Desktop: two joined columns (CategoryColumns). Phones: a bar
 * that opens the list, where a category's arrow expands its sub-categories.
 */
export function CategoryPanel(props: CategoryPanelProps) {
  return (
    <>
      <PhonePanel {...props} />
      <DesktopPanel {...props} />
    </>
  );
}

function DesktopPanel({ data, selection, isLoading }: CategoryPanelProps) {
  const { businessUnit } = useShop();
  const height = 'max-h-[calc(100dvh-var(--spacing-header-full)-2.5rem)]';

  if (!data) {
    if (!isLoading) return null;
    return (
      <div className={cn('hidden overflow-hidden card-surface py-2 lg:block', height)}>
        {Array.from({ length: 13 }, (_, i) => (
          <div key={i} className="flex h-11 items-center gap-3 px-4">
            <Skeleton className="size-5" />
            <Skeleton className="h-3" style={{ width: `${35 + ((i * 17) % 35)}%` }} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <CategoryColumns
      data={data}
      buId={businessUnit.BusinessUnitID}
      activeCategoryId={selection.kind === 'category' ? selection.categoryId : null}
      activeSubId={selection.kind === 'category' ? selection.subCategoryId : undefined}
      allActive={selection.kind === 'all'}
      className={cn('hidden animate-fade-in lg:flex', height)}
    />
  );
}

function PhonePanel({ data, selection }: CategoryPanelProps) {
  const { t, formatNumber } = useI18n();
  const { businessUnit } = useShop();
  const buId = businessUnit.BusinessUnitID;
  const activeCategoryId = selection.kind === 'category' ? selection.categoryId : null;
  const activeSubId = selection.kind === 'category' ? selection.subCategoryId : undefined;

  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<Record<number, boolean>>(() =>
    activeCategoryId ? { [activeCategoryId]: true } : {},
  );

  const activeCategory = data?.Categories.find((c) => c.CategoryID === activeCategoryId);
  const activeSub = activeCategory?.SubCategories.find((s) => s.SubCategoryID === activeSubId);
  const currentLabel =
    selection.kind === 'all'
      ? t('catalog.allProducts')
      : activeCategory
        ? [activeCategory.CategoryName, activeSub?.SubCategoryName].filter(Boolean).join(' › ')
        : '';
  const close = () => setOpen(false);
  const linkClass = 'flex h-11 min-w-0 flex-1 items-center gap-3 pl-4 text-sm';

  return (
    <aside className="card-surface lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-2.5 px-4 py-3.5 text-left"
      >
        <LayoutGrid className="size-4 shrink-0 text-primary" />
        <span className="text-[15px] font-semibold tracking-tight">{t('catalog.allCategory')}</span>
        <span className="ml-auto max-w-[50%] truncate text-xs text-muted-foreground">{currentLabel}</span>
        <ChevronDown
          className={cn(
            'size-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-smooth',
            open && 'rotate-180',
          )}
        />
      </button>

      {open && data && (
        <nav aria-label={t('catalog.allCategory')} className="animate-fade-in border-t border-border/70 py-2">
          <ul>
            <li className="flex items-center">
              <SmoothLink
                href={routes.products(buId)}
                onClick={close}
                className={cn(linkClass, selection.kind === 'all' && 'font-semibold text-primary')}
              >
                <span aria-hidden className="grid size-6 place-items-center">
                  <LayoutGrid className="size-[1.2rem]" strokeWidth={1.6} />
                </span>
                <span className="min-w-0 flex-1 truncate">{t('catalog.allProducts')}</span>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  {formatNumber(data.TotalProductCount)}
                </span>
              </SmoothLink>
              <span className="w-11 shrink-0" />
            </li>
            {data.Categories.map((category) => {
              const hasSubs = category.SubCategories.length > 0;
              const isOpen = hasSubs && !!expanded[category.CategoryID];
              return (
                <li key={category.CategoryID}>
                  <div className="flex items-center">
                    <SmoothLink
                      href={routes.category(buId, category.CategoryID)}
                      onClick={close}
                      className={cn(
                        linkClass,
                        activeCategoryId === category.CategoryID && 'font-semibold text-primary',
                      )}
                    >
                      <CategoryIcon name={category.CategoryName} imageUrl={category.ImageUrl} />
                      <span className="min-w-0 flex-1 truncate">{category.CategoryName}</span>
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        {formatNumber(category.ProductCount)}
                      </span>
                    </SmoothLink>
                    {hasSubs ? (
                      <button
                        type="button"
                        onClick={() => setExpanded((e) => ({ ...e, [category.CategoryID]: !isOpen }))}
                        aria-expanded={isOpen}
                        aria-label={t(isOpen ? 'catalog.collapse' : 'catalog.expand', { name: category.CategoryName })}
                        className="grid h-11 w-11 shrink-0 place-items-center text-muted-foreground"
                      >
                        <ChevronRight
                          className={cn('size-4 transition-transform duration-300 ease-smooth', isOpen && 'rotate-90')}
                        />
                      </button>
                    ) : (
                      <span className="w-11 shrink-0" />
                    )}
                  </div>
                  {isOpen && (
                    <ul className="ml-7 animate-fade-in border-l border-border/80 pl-5">
                      {category.SubCategories.map((sub) => (
                        <li key={sub.SubCategoryID}>
                          <SmoothLink
                            href={routes.category(buId, category.CategoryID, sub.SubCategoryID)}
                            onClick={close}
                            className={cn(
                              'flex h-10 items-center gap-2 pr-11 text-[13px]',
                              activeSubId === sub.SubCategoryID
                                ? 'font-semibold text-primary'
                                : 'text-muted-foreground',
                            )}
                          >
                            <span className="min-w-0 flex-1 truncate">{sub.SubCategoryName}</span>
                            <span className="text-[11px] tabular-nums">{formatNumber(sub.ProductCount)}</span>
                          </SmoothLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </aside>
  );
}
