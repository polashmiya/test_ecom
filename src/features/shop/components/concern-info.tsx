'use client';

import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { useDocumentMeta } from '@/lib/hooks/use-document-meta';
import { ButtonLink, buttonVariants } from '@/components/ui/button';
import { ConcernBrand } from '@/features/site/components/concern-brand';
import { useSite } from '@/features/site/site-provider';
import type { BusinessUnit } from '@/features/site/types';

/** Page of an information-only concern (9A): text, external link and contact. No branch, catalog or cart. */
export function ConcernInfo({ businessUnit }: { businessUnit: BusinessUnit }) {
  const t = useT();
  const site = useSite();
  useDocumentMeta(`${businessUnit.BusinessUnitName} | ${site.AccountName}`);

  return (
    <div className="container-page py-8 lg:py-12">
      <section className="relative isolate mx-auto flex max-w-3xl flex-col items-start gap-6 overflow-hidden card-surface p-7 sm:p-10">
        <span aria-hidden className="absolute -top-24 -right-24 -z-10 size-72 rounded-full bg-primary-soft blur-3xl" />
        <p className="text-eyebrow text-accent">{t('site.information')}</p>
        <h1 className="flex max-w-full flex-wrap items-center gap-4 font-display text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
          <ConcernBrand businessUnit={businessUnit} logoClassName="h-14 max-w-48" />
        </h1>
        {businessUnit.InfoText && (
          <p className="leading-relaxed whitespace-pre-line text-muted-foreground">{businessUnit.InfoText}</p>
        )}
        {businessUnit.ExternalLink && (
          <a
            href={businessUnit.ExternalLink}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ size: 'lg', shape: 'pill' })}
          >
            {t('site.visitWebsite')}
            <ExternalLink />
          </a>
        )}
        <ul className="flex flex-col gap-3 text-sm">
          {businessUnit.BusinessUnitAddress && (
            <ContactRow icon={<MapPin />}>{businessUnit.BusinessUnitAddress}</ContactRow>
          )}
          {businessUnit.MobileNumber && (
            <ContactRow icon={<Phone />}>
              <a href={`tel:${businessUnit.MobileNumber}`} className="font-semibold hover:text-primary">
                {businessUnit.MobileNumber}
              </a>
            </ContactRow>
          )}
          {businessUnit.Email && (
            <ContactRow icon={<Mail />}>
              <a href={`mailto:${businessUnit.Email}`} className="font-semibold break-all hover:text-primary">
                {businessUnit.Email}
              </a>
            </ContactRow>
          )}
        </ul>
        <ButtonLink href={routes.home()} variant="outline" shape="pill">
          {t('common.backHome')}
        </ButtonLink>
      </section>
    </div>
  );
}

function ContactRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-control bg-primary-soft text-primary [&_svg]:size-4">
        {icon}
      </span>
      <span className="min-w-0">{children}</span>
    </li>
  );
}
