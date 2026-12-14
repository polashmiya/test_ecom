'use client';

import { useT } from '@/i18n/i18n-provider';
import { useDocumentMeta } from '@/lib/hooks/use-document-meta';
import { BannerSlider } from '@/features/banners/components/banner-slider';
import { PopupBanner, popupKey } from '@/features/popup/components/popup-banner';
import { useSite } from '../site-provider';
import { ConcernList } from './concern-list';

/** Group home (S2): group banners, welcome intro, the concerns, group pop-up. All from by-domain. */
export function GroupHome() {
  const t = useT();
  const site = useSite();
  useDocumentMeta(site.AccountName);

  return (
    <div className="container-page flex flex-col gap-12 py-6 lg:gap-16 lg:py-8">
      <BannerSlider
        banners={site.Home.Banners}
        fallback={{ title: t('site.welcomeTitle', { name: site.AccountName }), text: t('site.welcomeText') }}
        size="large"
      />

      <section className="flex flex-col gap-8">
        <header className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
          <p className="inline-flex items-center gap-3 text-eyebrow text-accent">
            <span aria-hidden className="h-px w-8 bg-accent/60" />
            {t('site.ourConcerns')}
            <span aria-hidden className="h-px w-8 bg-accent/60" />
          </p>
          <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
            {t('site.welcomeTitle', { name: site.AccountName })}
          </h1>
          <p className="text-[15px] leading-relaxed text-muted-foreground">{t('site.welcomeText')}</p>
        </header>
        <ConcernList />
      </section>

      {site.Home.Popup && <PopupBanner key={popupKey(site.Home.Popup)} popup={site.Home.Popup} />}
    </div>
  );
}
