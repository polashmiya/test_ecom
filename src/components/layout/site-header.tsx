'use client';

import Link from 'next/link';
import { ChevronDown, Headset, Home, Mail, MapPin, Phone, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { brandConfig } from '@/config/brand';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { ButtonLink } from '@/components/ui/button';
import { useBranchDialog } from '@/features/branch/branch-dialog-store';
import { CategoryMenu } from '@/features/catalog/components/category-menu';
import { useActiveShop } from '@/features/shop/use-active-shop';
import { ThemeSwitcher } from '@/theme/components/theme-switcher';

/**
 * Header in three bands:
 *  1. top strip (inside a shop): contact details and branches of the business unit;
 *  2. brand band (sticky): logo tile, branch pill, product search, theme;
 *  3. nav bar: "Shop by category", the concerns, help line.
 */
export function SiteHeader() {
  const { businessUnit } = useActiveShop();
  return (
    <>
      {businessUnit && <TopStrip />}
      <BrandBand />
      <NavBar />
    </>
  );
}

function TopStrip() {
  const t = useT();
  const { businessUnit } = useActiveShop();
  if (!businessUnit) return null;
  return (
    <div className="bg-brand-deep text-white/80">
      <div className="container-page flex h-8 items-center gap-5 text-xs">
        {businessUnit.MobileNumber && (
          <a
            href={`tel:${businessUnit.MobileNumber}`}
            className="inline-flex shrink-0 items-center gap-1.5 hover:text-white"
          >
            <Phone className="size-3.5 text-accent" />
            {businessUnit.MobileNumber}
          </a>
        )}
        {businessUnit.Email && (
          <a
            href={`mailto:${businessUnit.Email}`}
            className="hidden shrink-0 items-center gap-1.5 hover:text-white sm:inline-flex"
          >
            <Mail className="size-3.5 text-accent" />
            {businessUnit.Email}
          </a>
        )}
        {businessUnit.Branches.length > 0 && (
          <p className="ml-auto hidden min-w-0 items-center gap-1.5 truncate md:flex">
            <MapPin className="size-3.5 shrink-0 text-accent" />
            <span className="font-semibold text-white">{t('site.branches')}:</span>
            <span className="truncate">{businessUnit.Branches.map((b) => b.BranchName).join(' · ')}</span>
          </p>
        )}
      </div>
    </div>
  );
}

function BrandBand() {
  const t = useT();
  const router = useRouter();
  const { site, businessUnit, branch } = useActiveShop();
  const openBranchDialog = useBranchDialog((state) => state.open);

  return (
    <header className="sticky top-0 z-40 bg-primary text-primary-foreground shadow-[0_6px_20px_-12px_rgb(0_0_0/0.45)]">
      <div className="container-page flex h-header items-center gap-3 lg:gap-4">
        <Link
          href={routes.home()}
          className="flex h-12 shrink-0 items-center gap-2 rounded-control bg-white px-2 shadow-sm transition-transform hover:scale-[1.02] sm:pr-3.5"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={brandConfig.logoSrc} alt="" className="h-10 w-auto" />
          <span className="hidden max-w-40 text-sm leading-[1.15] font-extrabold tracking-tight text-neutral-900 sm:block">
            {site.AccountName}
          </span>
        </Link>

        {businessUnit && branch && (
          <button
            type="button"
            onClick={() =>
              openBranchDialog(businessUnit.BusinessUnitID, window.location.pathname + window.location.search)
            }
            className="flex h-11 min-w-0 items-center gap-2 rounded-control border border-white/25 bg-white/10 px-3 text-left transition-colors hover:bg-white/20 lg:w-52"
            aria-label={`${t('branch.label')}: ${branch.BranchName}. ${t('branch.change')}`}
          >
            <MapPin className="size-4 shrink-0" />
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="text-[10px] tracking-wide text-white/70 uppercase">{t('branch.label')}</span>
              <span className="truncate text-sm font-semibold">{branch.BranchName}</span>
            </span>
            <ChevronDown className="size-4 shrink-0 opacity-80" />
          </button>
        )}

        {businessUnit ? (
          <form
            role="search"
            className="hidden min-w-0 flex-1 md:flex"
            onSubmit={(event) => {
              event.preventDefault();
              const search = String(new FormData(event.currentTarget).get('q') ?? '').trim();
              router.push(routes.products(businessUnit.BusinessUnitID, search ? { search } : undefined));
            }}
          >
            <input
              name="q"
              type="search"
              maxLength={100}
              placeholder={t('catalog.searchPlaceholder')}
              aria-label={t('header.search')}
              className="h-11 min-w-0 flex-1 rounded-l-control border-0 bg-white px-4 text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <button
              type="submit"
              aria-label={t('header.search')}
              className="grid h-11 w-12 place-items-center rounded-r-control bg-accent text-accent-foreground transition hover:brightness-105"
            >
              <Search className="size-5" />
            </button>
          </form>
        ) : (
          <div className="flex-1" />
        )}

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          {businessUnit && (
            <ButtonLink
              href={routes.products(businessUnit.BusinessUnitID)}
              variant="ghost"
              size="icon"
              aria-label={t('header.search')}
              className="text-white hover:bg-white/15 md:hidden"
            >
              <Search />
            </ButtonLink>
          )}
          <ThemeSwitcher buttonClassName="text-white hover:bg-white/15" />
        </div>
      </div>
    </header>
  );
}

function NavBar() {
  const t = useT();
  const router = useRouter();
  const { site, businessUnit, branch } = useActiveShop();
  const openBranchDialog = useBranchDialog((state) => state.open);

  const tabClass = (active: boolean) =>
    cn(
      'relative inline-flex h-12 shrink-0 items-center text-[13px] font-semibold tracking-wide whitespace-nowrap uppercase transition-colors',
      'after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-pill after:transition-colors',
      active ? 'text-primary after:bg-primary' : 'text-foreground/80 after:bg-transparent hover:text-primary',
    );

  return (
    <nav aria-label={t('site.ourConcerns')} className="border-b border-border bg-surface">
      <div className="container-page flex items-center gap-6">
        {businessUnit && branch && (
          <div className="hidden shrink-0 border-r border-border pr-6 lg:block">
            <CategoryMenu
              scope={{
                accountId: site.AccountID,
                businessUnitId: businessUnit.BusinessUnitID,
                branchId: branch.BranchID,
              }}
            />
          </div>
        )}

        <div className="scrollbar-none flex min-w-0 flex-1 items-center gap-6 overflow-x-auto">
          <Link href={routes.home()} className={tabClass(!businessUnit)} aria-label={t('header.home')}>
            <Home className="size-4" />
          </Link>
          {site.BusinessUnits.map((bu) => {
            const active = bu.BusinessUnitID === businessUnit?.BusinessUnitID;
            return (
              <button
                key={bu.BusinessUnitID}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() =>
                  active ? router.push(routes.shop(bu.BusinessUnitID)) : openBranchDialog(bu.BusinessUnitID)
                }
                className={tabClass(active)}
              >
                {bu.BusinessUnitName}
              </button>
            );
          })}
        </div>

        {businessUnit?.MobileNumber && (
          <a
            href={`tel:${businessUnit.MobileNumber}`}
            className="hidden shrink-0 items-center gap-2 text-[13px] font-medium text-foreground/80 hover:text-primary xl:inline-flex"
          >
            <Headset className="size-4 text-primary" />
            {t('header.helpLine')}: <span className="font-semibold">{businessUnit.MobileNumber}</span>
          </a>
        )}
      </div>
    </nav>
  );
}
