'use client';

import { Mail, MapPin, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import { useT } from '@/i18n/i18n-provider';
import { useActiveShop } from '@/features/shop/use-active-shop';
import { BrandLogo } from './brand-logo';

/** Footer with the site name and, inside a shop, that business unit's contact details and branches. */
export function SiteFooter() {
  const t = useT();
  const { site, businessUnit } = useActiveShop();
  const year = new Date().getFullYear();

  return (
    <footer className="relative isolate mt-20 overflow-hidden bg-brand-deep text-on-brand/75">
      {/* decorative layers */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-dots [mask-image:linear-gradient(to_bottom,black,transparent)] opacity-60"
      />
      <div aria-hidden className="absolute -top-40 right-0 -z-10 size-[30rem] rounded-full bg-primary/30 blur-3xl" />
      <span aria-hidden className="absolute inset-x-0 top-0 h-px hairline-accent" />

      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:gap-16">
        <div className="flex flex-col gap-4">
          <BrandLogo className="self-start rounded-card bg-media px-3 py-2 shadow-lift [&_span]:text-brand-deep" />
          {businessUnit && (
            <p className="max-w-sm text-sm leading-relaxed">
              <span className="font-display text-lg font-semibold text-on-brand">{businessUnit.BusinessUnitName}</span>
              {businessUnit.SecondaryName && (
                <span className="block text-on-brand/60">{businessUnit.SecondaryName}</span>
              )}
            </p>
          )}
        </div>

        {businessUnit && (businessUnit.MobileNumber || businessUnit.Email || businessUnit.BusinessUnitAddress) && (
          <div>
            <h2 className="mb-5 text-eyebrow text-accent">{t('site.contact')}</h2>
            <ul className="flex flex-col gap-3.5 text-sm">
              {businessUnit.BusinessUnitAddress && (
                <li className="flex gap-3">
                  <FooterIcon>
                    <MapPin />
                  </FooterIcon>
                  <span className="pt-1.5">{businessUnit.BusinessUnitAddress}</span>
                </li>
              )}
              {businessUnit.MobileNumber && (
                <li>
                  <a
                    href={`tel:${businessUnit.MobileNumber}`}
                    className="flex items-center gap-3 transition-colors hover:text-on-brand"
                  >
                    <FooterIcon>
                      <Phone />
                    </FooterIcon>
                    {businessUnit.MobileNumber}
                  </a>
                </li>
              )}
              {businessUnit.Email && (
                <li>
                  <a
                    href={`mailto:${businessUnit.Email}`}
                    className="flex items-center gap-3 break-all transition-colors hover:text-on-brand"
                  >
                    <FooterIcon>
                      <Mail />
                    </FooterIcon>
                    {businessUnit.Email}
                  </a>
                </li>
              )}
            </ul>
          </div>
        )}

        {businessUnit && businessUnit.Branches.length > 0 && (
          <div>
            <h2 className="mb-5 text-eyebrow text-accent">{t('site.branches')}</h2>
            <ul className="flex flex-col gap-4 text-sm">
              {businessUnit.Branches.map((branch) => (
                <li key={branch.BranchID} className="border-l-2 border-on-brand/15 pl-3.5">
                  <span className="font-semibold text-on-brand">{branch.BranchName}</span>
                  {branch.BranchAddress && (
                    <span className="mt-0.5 block text-xs text-on-brand/60">{branch.BranchAddress}</span>
                  )}
                  {branch.MobileNumber && (
                    <a
                      href={`tel:${branch.MobileNumber}`}
                      className="mt-0.5 block text-xs text-on-brand/60 transition-colors hover:text-on-brand"
                    >
                      {branch.MobileNumber}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="border-t border-on-brand/10">
        <p className="container-page py-5 text-xs text-on-brand/55">
          {t('site.copyright', { year, name: site.AccountName })}
        </p>
      </div>
    </footer>
  );
}

function FooterIcon({ children }: { children: ReactNode }) {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-pill bg-on-brand/10 text-accent [&_svg]:size-3.5">
      {children}
    </span>
  );
}
