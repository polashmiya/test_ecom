'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import { CategoryPanel, type PanelSelection } from '@/features/catalog/components/category-panel';
import type { CategoryList } from '@/features/catalog/types';

/** Scroll positions (px) where the sidebar leaves and comes back; two values, so it never flickers in between. */
const HIDE_AT = 220;
const SHOW_AT = 90;

function useScrolledDown(): boolean {
  const [down, setDown] = useState(false);
  useEffect(() => {
    const update = () => setDown((was) => window.scrollY > (was ? SHOW_AT : HIDE_AT));
    const frame = requestAnimationFrame(update);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
    };
  }, []);
  return down;
}

/**
 * Shop pages with the category sidebar on the left (home and item list). On
 * desktop the sidebar slides away once the customer scrolls down, the content
 * takes the full width, and it returns at the top of the page. Meanwhile "Shop
 * by category" in the sticky nav bar opens the same panel.
 */
export function CatalogLayout({
  categories,
  categoriesLoading,
  selection,
  children,
}: {
  categories: CategoryList | undefined;
  categoriesLoading?: boolean;
  selection: PanelSelection;
  children: ReactNode;
}) {
  const hidden = useScrolledDown();
  return (
    <div
      className={cn(
        'container-page grid items-start gap-4 py-4 transition-[grid-template-columns,column-gap] duration-500 ease-smooth lg:py-5',
        hidden ? 'lg:grid-cols-[0rem_minmax(0,1fr)] lg:gap-0' : 'lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-5',
      )}
    >
      {/* fixed width inside the shrinking column, so the list itself never re-wraps */}
      <div
        className={cn(
          'min-w-0 transition-[translate,opacity,visibility] duration-500 ease-smooth lg:sticky lg:top-[calc(var(--spacing-header-full)+1.25rem)] lg:z-20 lg:w-60',
          hidden && 'lg:invisible lg:-translate-x-[calc(100%+1.25rem)] lg:opacity-0',
        )}
      >
        <CategoryPanel data={categories} selection={selection} isLoading={categoriesLoading} />
      </div>
      <div className="flex min-w-0 animate-fade-in flex-col gap-12">{children}</div>
    </div>
  );
}
