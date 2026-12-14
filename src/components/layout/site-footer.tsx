'use client';

import { Mail, MapPin, Phone } from 'lucide-react';
import { useT } from '@/i18n/i18n-provider';
import { useActiveShop } from '@/features/shop/use-active-shop';
import { BrandLogo } from './brand-logo';

/** Footer with the site name and, inside a shop, that business unit's contact details and branches. */
export function SiteFooter() {
  const t = useT();
  const { site, businessUnit } = useActiveShop();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-12 bg-brand-deep text-white/75">
      <div className="container-page grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col gap-3">
          <BrandLogo className="self-start rounded-control bg-white px-2 py-1 [&_span]:text-neutral-900" />
          {businessUnit && (
            <p className="text-sm text-white/70">
              {businessUnit.BusinessUnitName}
              {businessUnit.SecondaryName ? ` · ${businessUnit.SecondaryName}` : ''}
            </p>
          )}
        </div>

        {businessUnit && (businessUnit.MobileNumber || businessUnit.Email || businessUnit.BusinessUnitAddress) && (
          <div>
            <h2 className="mb-3 text-sm font-bold tracking-wide text-white uppercase">{t('site.contact')}</h2>
            <ul className="flex flex-col gap-2 text-sm text-white/70">
              {businessUnit.BusinessUnitAddress && (
                <li className="flex gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
                  {businessUnit.BusinessUnitAddress}
                </li>
              )}
              {businessUnit.MobileNumber && (
                <li>
                  <a href={`tel:${businessUnit.MobileNumber}`} className="flex gap-2 hover:text-white">
                    <Phone className="mt-0.5 size-4 shrink-0 text-accent" />
                    {businessUnit.MobileNumber}
                  </a>
                </li>
              )}
              {businessUnit.Email && (
                <li>
                  <a href={`mailto:${businessUnit.Email}`} className="flex gap-2 break-all hover:text-white">
                    <Mail className="mt-0.5 size-4 shrink-0 text-accent" />
                    {businessUnit.Email}
                  </a>
                </li>
              )}
            </ul>
          </div>
        )}

        {businessUnit && businessUnit.Branches.length > 0 && (
          <div>
            <h2 className="mb-3 text-sm font-bold tracking-wide text-white uppercase">{t('site.branches')}</h2>
            <ul className="flex flex-col gap-2.5 text-sm">
              {businessUnit.Branches.map((branch) => (
                <li key={branch.BranchID}>
                  <span className="font-semibold text-white">{branch.BranchName}</span>
                  {branch.BranchAddress && <span className="block text-xs text-white/60">{branch.BranchAddress}</span>}
                  {branch.MobileNumber && (
                    <a href={`tel:${branch.MobileNumber}`} className="block text-xs text-white/60 hover:text-white">
                      {branch.MobileNumber}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="border-t border-white/10">
        <p className="container-page py-4 text-xs text-white/60">
          {t('site.copyright', { year, name: site.AccountName })}
        </p>
      </div>
    </footer>
  );
}
