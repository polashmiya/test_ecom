'use client';

import { useQuery } from '@tanstack/react-query';
import { createContext, use, useContext, useEffect, type ReactNode } from 'react';
import { browser } from 'react-dom';
import { env } from '@/config/env';
import { hasErrorCode } from '@/lib/api/errors';
import { queryKeys } from '@/lib/query/keys';
import { QueryError } from '@/components/ui/query-error';
import { markAppReady } from '@/components/layout/app-splash';
import { fetchSiteByDomain } from './api';
import { SiteNotFound } from './components/site-not-found';
import type { BusinessUnit, Site } from './types';

const SiteContext = createContext<Site | null>(null);

/** Domain sent to by-domain: the override from .env, else the browser hostname (S1). */
export function resolveSiteDomain(): string {
  return env.domainOverride || window.location.hostname;
}

/**
 * Start-up (S1): resolves the site from the domain once and gives it to the
 * whole app. Browser only, because the domain is the browser's hostname.
 */
export function SiteProvider({ children }: { children: ReactNode }) {
  use(browser('The store is resolved from window.location.hostname.'));
  const domain = resolveSiteDomain();

  const query = useQuery({
    queryKey: queryKeys.site(domain),
    queryFn: ({ signal }) => fetchSiteByDomain(domain, signal),
    staleTime: 10 * 60_000,
  });

  // The start-up loader (root layout) stays on screen until this resolves.
  const resolved = !query.isPending;
  useEffect(() => {
    if (resolved) markAppReady();
  }, [resolved]);

  if (query.isPending) return null;

  if (query.isError) {
    if (hasErrorCode(query.error, 'SITE_NOT_FOUND', 'VALIDATION')) return <SiteNotFound domain={domain} />;
    return (
      <main className="grid min-h-dvh place-items-center">
        <QueryError error={query.error} onRetry={() => query.refetch()} />
      </main>
    );
  }

  return <SiteContext.Provider value={query.data}>{children}</SiteContext.Provider>;
}

export function useSite(): Site {
  const site = useContext(SiteContext);
  if (!site) throw new Error('useSite must be used inside <SiteProvider>.');
  return site;
}

export function useBusinessUnit(businessUnitId: number | null): BusinessUnit | null {
  const site = useSite();
  if (businessUnitId === null) return null;
  return site.BusinessUnits.find((bu) => bu.BusinessUnitID === businessUnitId) ?? null;
}
