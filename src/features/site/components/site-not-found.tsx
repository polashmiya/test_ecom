'use client';

import { Globe } from 'lucide-react';
import { env } from '@/config/env';
import { useT } from '@/i18n/i18n-provider';
import { StateMessage } from '@/components/ui/state-message';

/** Shown when by-domain answers SITE_NOT_FOUND (S1). */
export function SiteNotFound({ domain }: { domain: string }) {
  const t = useT();
  return (
    <main className="grid min-h-dvh place-items-center bg-background">
      <StateMessage
        icon={<Globe />}
        title={t('site.notFoundTitle')}
        text={
          <>
            {t('site.notFoundText')}
            <span className="mt-2 block font-mono text-xs">{t('site.notFoundDomain', { domain })}</span>
            {env.isDev && <span className="mt-2 block text-xs">{t('site.notFoundDevHint')}</span>}
          </>
        }
      />
    </main>
  );
}
