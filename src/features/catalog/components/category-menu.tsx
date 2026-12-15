'use client';

import { Menu } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { useRef, useState } from 'react';
import { useT } from '@/i18n/i18n-provider';
import { queryKeys, type ShopScope } from '@/lib/query/keys';
import { cn } from '@/lib/utils/cn';
import { parseId } from '@/lib/utils/parse-id';
import { fetchCategories } from '../api';
import { CategoryColumns } from './category-columns';

/** Id of the category panel that is already open under the button at the top of the home page. */
export const homeCategoriesId = 'home-categories';

/**
 * "Shop by category" in the sticky nav bar. At the top of the home page the panel
 * is part of the page, right under this button, so there is nothing to open.
 * Scrolled down, or on any other page, the same panel opens here on hover.
 * Reads the same cached category list (3.3), so it adds no request.
 */
export function CategoryMenu({ scope }: { scope: ShopScope }) {
  const t = useT();
  const params = useParams<{ categoryId?: string; subCategoryId?: string }>();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const { data } = useQuery({
    queryKey: queryKeys.categories(scope),
    queryFn: ({ signal }) => fetchCategories(scope, signal),
    // fetch only when opened; otherwise reuse what the page already loaded
    enabled: open,
  });

  const panelIsOnPage = () => {
    const panel = document.getElementById(homeCategoriesId);
    const button = buttonRef.current;
    if (!panel || !button) return false;
    const box = panel.getBoundingClientRect();
    return box.height > 0 && box.top >= button.getBoundingClientRect().bottom - 8;
  };
  const show = () => setOpen(!panelIsOnPage());

  return (
    <div
      // as tall as the bar, so there is no gap between the button and the panel
      className="relative flex h-full items-center"
      onMouseEnter={show}
      onMouseLeave={() => setOpen(false)}
      onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={() => (open ? setOpen(false) : show())}
        aria-expanded={open}
        className="flex h-full w-64 items-center gap-3 px-4 text-[13.5px] font-semibold tracking-wide uppercase transition-colors duration-200 hover:text-primary"
      >
        <span className="grid size-6 place-items-center">
          <Menu className="size-5" strokeWidth={1.75} />
        </span>
        {t('header.shopByCategory')}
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
            activeCategoryId={parseId(params.categoryId)}
            activeSubId={parseId(params.subCategoryId) ?? undefined}
            onNavigate={() => setOpen(false)}
            className="max-h-[calc(100dvh-var(--spacing-header-full)-1rem)] w-64 shadow-popover"
          />
        </div>
      )}
    </div>
  );
}
