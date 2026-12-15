'use client';

import { ChevronDown, Menu } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useT } from '@/i18n/i18n-provider';
import { queryKeys, type ShopScope } from '@/lib/query/keys';
import { cn } from '@/lib/utils/cn';
import { fetchCategories } from '../api';
import { CategoryColumns } from './category-columns';

/**
 * "Shop by category" in the nav bar: opens the same panel as the sidebar, so it
 * is one hover away after the sidebar has scrolled off. Reads the same cached
 * category list (3.3), so it adds no request.
 */
export function CategoryMenu({ scope }: { scope: ShopScope }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const { data } = useQuery({
    queryKey: queryKeys.categories(scope),
    queryFn: ({ signal }) => fetchCategories(scope, signal),
    // fetch only when opened; otherwise reuse what the page already loaded
    enabled: open,
  });

  return (
    <div
      // as tall as the bar, so there is no gap between the button and the panel
      className="relative flex h-full items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex h-full w-60 items-center gap-3 px-4 text-sm font-semibold transition-colors duration-200 hover:text-primary"
      >
        <Menu className="size-5" strokeWidth={1.75} />
        {t('header.shopByCategory')}
        <ChevronDown
          className={cn('ml-auto size-4 transition-transform duration-300 ease-smooth', open && 'rotate-180')}
        />
      </button>

      {data && data.Categories.length > 0 && (
        <div
          inert={!open}
          className={cn(
            'absolute top-full left-0 z-50 transition-[opacity,translate,visibility] duration-250 ease-smooth',
            open ? 'visible opacity-100' : 'invisible -translate-y-1.5 opacity-0',
          )}
        >
          <CategoryColumns
            data={data}
            buId={scope.businessUnitId}
            onNavigate={() => setOpen(false)}
            className="max-h-[calc(100dvh-var(--spacing-header-full)-1.5rem)] w-60 rounded-t-none shadow-popover"
          />
        </div>
      )}
    </div>
  );
}
