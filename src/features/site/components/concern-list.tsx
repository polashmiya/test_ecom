'use client';

import { ChevronRight, Store } from 'lucide-react';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { useBranchDialog } from '@/features/branch/branch-dialog-store';
import { useSite } from '../site-provider';

/** "Our concerns" (S2): the site's business units. Picking one asks for its branch (S4). */
export function ConcernList() {
  const t = useT();
  const site = useSite();
  const openBranchDialog = useBranchDialog((state) => state.open);

  return (
    <aside className="overflow-hidden rounded-card border border-border bg-surface lg:sticky lg:top-[calc(var(--spacing-header)+1rem)]">
      <h2 className="flex items-center gap-2.5 border-b border-border px-4 py-3.5 text-[13px] font-bold tracking-wide uppercase">
        <span className="grid size-7 place-items-center rounded-control bg-primary text-primary-foreground">
          <Store className="size-3.5" />
        </span>
        {t('site.ourConcerns')}
      </h2>
      {site.BusinessUnits.length === 0 ? (
        <p className="p-4 text-sm text-muted-foreground">{t('site.noConcerns')}</p>
      ) : (
        <ul className="py-1.5">
          {site.BusinessUnits.map((bu) => (
            <li key={bu.BusinessUnitID}>
              <button
                type="button"
                onClick={() => openBranchDialog(bu.BusinessUnitID, routes.shop(bu.BusinessUnitID))}
                className="group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-pill bg-primary-soft text-sm font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  {(bu.BusinessUnitCode || bu.BusinessUnitName).slice(0, 2).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold group-hover:text-primary">{bu.BusinessUnitName}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {bu.SecondaryName || t('site.shopOnline')}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
