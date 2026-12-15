'use client';

import { ChevronRight, LayoutGrid } from 'lucide-react';
import { useState, type FocusEvent, type ReactNode } from 'react';
import { routes } from '@/config/routes';
import { useI18n } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { SmoothLink } from '@/components/ui/smooth-link';
import type { CategoryList } from '../types';
import { CategoryIcon } from './category-icon';

/**
 * Categories with the hovered one's sub-categories in a second column that sits
 * directly against the first, at the same height. Sits under "Shop by category":
 * as part of the home page, and as its drop-down everywhere else. Desktop only.
 */
export function CategoryColumns({
  data,
  buId,
  activeCategoryId = null,
  activeSubId,
  onNavigate,
  id,
  className,
}: {
  data: CategoryList;
  buId: number;
  activeCategoryId?: number | null;
  activeSubId?: number;
  onNavigate?: () => void;
  id?: string;
  className?: string;
}) {
  const { t, formatNumber } = useI18n();
  const [hoverId, setHoverId] = useState<number | null>(null);
  // the soft highlight that glides to the hovered line
  const [glide, setGlide] = useState({ top: 0, visible: false });

  const hovered = data.Categories.find((c) => c.CategoryID === hoverId);
  const showSubs = !!hovered && hovered.SubCategories.length > 0;

  const enter = (categoryId: number | null, line: HTMLElement) => {
    setHoverId(categoryId);
    setGlide({ top: line.offsetTop, visible: true });
  };
  const leave = () => {
    setHoverId(null);
    setGlide((g) => ({ ...g, visible: false }));
  };
  const navigate = () => {
    leave();
    onNavigate?.();
  };

  return (
    <div
      id={id}
      onMouseLeave={leave}
      onBlur={(event: FocusEvent<HTMLDivElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) leave();
      }}
      onKeyDown={(event) => event.key === 'Escape' && leave()}
      className={cn(
        'relative flex flex-col card-surface rounded-t-none rounded-bl-none',
        // the panel's white runs on to the left edge of the screen
        'before:absolute before:top-0 before:right-full before:-bottom-px before:w-screen before:border-b before:border-border/70 before:bg-surface',
        showSubs && 'rounded-r-none',
        className,
      )}
    >
      <ul className="relative scrollbar-none min-h-0 flex-1 overflow-y-auto overscroll-contain py-2">
        <li
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-0 top-0 h-10.5 bg-surface-muted transition-[translate,opacity] duration-250 ease-smooth',
            glide.visible ? 'opacity-100' : 'opacity-0',
          )}
          style={{ translate: `0 ${glide.top}px` }}
        />
        <Line
          href={routes.products(buId)}
          icon={
            <span aria-hidden className="grid size-6 shrink-0 place-items-center">
              <LayoutGrid className="size-[1.2rem]" strokeWidth={1.6} />
            </span>
          }
          label={t('catalog.allProducts')}
          count={formatNumber(data.TotalProductCount)}
          active={false}
          onEnter={(line) => enter(null, line)}
          onNavigate={navigate}
        />
        {data.Categories.map((category) => (
          <Line
            key={category.CategoryID}
            href={routes.category(buId, category.CategoryID)}
            icon={<CategoryIcon name={category.CategoryName} imageUrl={category.ImageUrl} />}
            label={category.CategoryName}
            count={formatNumber(category.ProductCount)}
            active={category.CategoryID === activeCategoryId}
            hovered={category.CategoryID === hoverId}
            hasMore={category.SubCategories.length > 0}
            onEnter={(line) => enter(category.CategoryID, line)}
            onNavigate={navigate}
          />
        ))}
      </ul>

      {showSubs && (
        <div className="absolute inset-y-0 left-full z-30 w-64 animate-fade-in overflow-hidden rounded-br-card border-l border-border bg-surface shadow-popover">
          {/* a new key fades the next category's list in */}
          <ul
            key={hovered.CategoryID}
            className="scrollbar-none h-full animate-fade-in overflow-y-auto overscroll-contain py-2"
          >
            {hovered.SubCategories.map((sub) => {
              const active = hovered.CategoryID === activeCategoryId && sub.SubCategoryID === activeSubId;
              return (
                <li key={sub.SubCategoryID}>
                  <SmoothLink
                    href={routes.category(buId, hovered.CategoryID, sub.SubCategoryID)}
                    onClick={navigate}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex h-10.5 items-center gap-3 px-5 text-sm transition-colors duration-200 hover:bg-surface-muted hover:text-primary',
                      active ? 'font-semibold text-primary' : 'text-foreground/85',
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate">{sub.SubCategoryName}</span>
                    <span className="text-[11px] text-muted-foreground/80 tabular-nums">
                      {formatNumber(sub.ProductCount)}
                    </span>
                  </SmoothLink>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function Line({
  href,
  icon,
  label,
  count,
  active,
  hovered = false,
  hasMore = false,
  onEnter,
  onNavigate,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  count: string;
  active: boolean;
  hovered?: boolean;
  hasMore?: boolean;
  onEnter: (line: HTMLElement) => void;
  onNavigate: () => void;
}) {
  return (
    <li onMouseEnter={(event) => onEnter(event.currentTarget)}>
      <SmoothLink
        href={href}
        onClick={onNavigate}
        onFocus={(event) => onEnter(event.currentTarget.parentElement!)}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'relative flex h-10.5 items-center gap-3 pr-3 pl-4 text-sm transition-colors duration-200 hover:text-primary',
          active || hovered ? 'text-primary' : 'text-foreground/85',
          active && 'font-semibold',
        )}
      >
        {icon}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span className="text-[11px] font-normal text-muted-foreground/80 tabular-nums">{count}</span>
        <ChevronRight
          aria-hidden
          className={cn('size-4 shrink-0 text-muted-foreground/60', !hasMore && 'invisible')}
          strokeWidth={1.75}
        />
      </SmoothLink>
    </li>
  );
}
