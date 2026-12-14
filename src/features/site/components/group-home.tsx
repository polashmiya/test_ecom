'use client';

import { Sparkles } from 'lucide-react';
import { useT } from '@/i18n/i18n-provider';
import { useDocumentMeta } from '@/lib/hooks/use-document-meta';
import { BannerSlider } from '@/features/banners/components/banner-slider';
import { PopupBanner, popupKey } from '@/features/popup/components/popup-banner';
import { useSite } from '../site-provider';
import { ConcernList } from './concern-list';

/** Group home (S2): concerns on the left, group banners, welcome box, group pop-up. All from by-domain. */
export function GroupHome() {
  const t = useT();
  const site = useSite();
  useDocumentMeta(site.AccountName);

  return (
    <div className="container-page grid items-start gap-5 py-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-6 lg:py-6">
      <ConcernList />
      <div className="flex min-w-0 flex-col gap-5">
        <BannerSlider
          banners={site.Home.Banners}
          fallback={{ title: t('site.welcomeTitle', { name: site.AccountName }), text: t('site.welcomeText') }}
          size="large"
        />
        <section className="flex items-start gap-4 rounded-card border [border-top-width:3px] border-border border-t-accent bg-surface p-5 shadow-card sm:p-6">
          <span className="grid size-11 shrink-0 place-items-center rounded-pill bg-primary-soft text-primary">
            <Sparkles className="size-5" />
          </span>
          <div>
            <h1 className="text-lg font-bold">{t('site.welcomeTitle', { name: site.AccountName })}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t('site.welcomeText')}</p>
          </div>
        </section>
      </div>
      {site.Home.Popup && <PopupBanner key={popupKey(site.Home.Popup)} popup={site.Home.Popup} />}
    </div>
  );
}
