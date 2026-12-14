'use client';

import { ArrowUpRight, Store } from 'lucide-react';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { StateMessage } from '@/components/ui/state-message';
import { useBranchDialog } from '@/features/branch/branch-dialog-store';
import { useSite } from '../site-provider';

/** "Our concerns" (S2): the site's business units as cards. Picking one asks for its branch (S4). */
export function ConcernList() {
  const t = useT();
  const site = useSite();
  const openBranchDialog = useBranchDialog((state) => state.open);

  if (site.BusinessUnits.length === 0) {
    return <StateMessage icon={<Store />} title={t('site.ourConcerns')} text={t('site.noConcerns')} />;
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
      {site.BusinessUnits.map((bu, i) => (
        <li key={bu.BusinessUnitID} className="animate-rise" style={{ animationDelay: `${i * 70}ms` }}>
          <button
            type="button"
            onClick={() => openBranchDialog(bu.BusinessUnitID, routes.shop(bu.BusinessUnitID))}
            className="group relative isolate flex h-full w-full card-hover flex-col gap-6 overflow-hidden card-surface p-6 text-left"
          >
            {/* soft brand glow in the corner */}
            <span
              aria-hidden
              className="absolute -top-16 -right-16 -z-10 size-48 rounded-full bg-primary-soft opacity-70 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
            />
            <span className="flex items-start justify-between gap-3">
              <span className="grid size-14 place-items-center rounded-card bg-primary-soft font-display text-xl font-semibold text-primary ring-1 ring-primary/10 transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                {(bu.BusinessUnitCode || bu.BusinessUnitName).slice(0, 2).toUpperCase()}
              </span>
              <span className="grid size-10 place-items-center rounded-pill border border-border bg-surface text-muted-foreground transition-[background-color,color,border-color,transform] duration-300 group-hover:rotate-45 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowUpRight className="size-4" />
              </span>
            </span>
            <span className="flex min-w-0 flex-col gap-1">
              <span className="truncate font-display text-xl font-semibold tracking-tight">{bu.BusinessUnitName}</span>
              <span className="truncate text-sm text-muted-foreground">{bu.SecondaryName || t('site.shopOnline')}</span>
            </span>
            <span className="mt-auto inline-flex items-center gap-1.5 border-t border-border/70 pt-4 text-[13px] font-semibold text-primary">
              {t('site.startShopping')}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
