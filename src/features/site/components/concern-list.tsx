'use client';

import { ArrowUpRight, Store } from 'lucide-react';
import { useT } from '@/i18n/i18n-provider';
import { StateMessage } from '@/components/ui/state-message';
import { useSite } from '../site-provider';
import { sellsOnline, type BusinessUnit } from '../types';
import { useOpenConcern } from '../use-open-concern';
import { useConcernBranding } from './concern-brand';

/** "Our concerns" (S2): the site's business units as cards. Picking one asks for its branch (S4) or opens its information page. */
export function ConcernList() {
  const t = useT();
  const site = useSite();

  if (site.BusinessUnits.length === 0) {
    return <StateMessage icon={<Store />} title={t('site.ourConcerns')} text={t('site.noConcerns')} />;
  }

  return (
    <ul className="flex flex-wrap justify-center gap-4">
      {site.BusinessUnits.map((bu, i) => (
        <li
          key={bu.BusinessUnitID}
          className="w-full animate-rise sm:w-[calc(50%-0.5rem)] lg:w-[25rem]"
          style={{ animationDelay: `${i * 70}ms` }}
        >
          <ConcernCard businessUnit={bu} />
        </li>
      ))}
    </ul>
  );
}

function ConcernCard({ businessUnit: bu }: { businessUnit: BusinessUnit }) {
  const t = useT();
  const openConcern = useOpenConcern();
  const { logo, showName } = useConcernBranding(bu);
  const online = sellsOnline(bu);

  return (
    <button
      type="button"
      onClick={() => openConcern(bu)}
      aria-label={bu.BusinessUnitName}
      className="group relative isolate flex h-full w-full card-hover flex-col gap-6 overflow-hidden card-surface p-6 text-left"
    >
      {/* soft brand glow in the corner */}
      <span
        aria-hidden
        className="absolute -top-16 -right-16 -z-10 size-48 rounded-full bg-primary-soft opacity-70 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
      />
      <span className="flex items-start justify-between gap-3">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- store images load straight from the API host
          <img
            src={logo}
            alt=""
            className="h-14 w-auto max-w-36 rounded-card bg-media object-contain p-1.5 ring-1 ring-border/70"
          />
        ) : (
          <span className="grid size-14 place-items-center rounded-card bg-primary-soft font-display text-xl font-semibold text-primary ring-1 ring-primary/10 transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
            {(bu.BusinessUnitCode || bu.BusinessUnitName).slice(0, 2).toUpperCase()}
          </span>
        )}
        <span className="grid size-10 place-items-center rounded-pill border border-border bg-surface text-muted-foreground transition-[background-color,color,border-color,transform] duration-300 group-hover:rotate-45 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowUpRight className="size-4" />
        </span>
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        {showName && (
          <span className="truncate font-display text-xl font-semibold tracking-tight">{bu.BusinessUnitName}</span>
        )}
        <span className="truncate text-sm text-muted-foreground">
          {(bu.SecondaryName !== bu.BusinessUnitName && bu.SecondaryName) ||
            t(online ? 'site.shopOnline' : 'site.information')}
        </span>
      </span>
      <span className="mt-auto inline-flex items-center gap-1.5 border-t border-border/70 pt-4 text-[13px] font-semibold text-primary">
        {t(online ? 'site.startShopping' : 'site.viewInformation')}
      </span>
    </button>
  );
}
