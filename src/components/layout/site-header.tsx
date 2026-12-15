'use client';

import Link from 'next/link';
import { ChevronDown, Headset, Home, Mail, MapPin, Phone, Search } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { brandConfig } from '@/config/brand';
import { routes } from '@/config/routes';
import { LanguageSwitcher } from '@/i18n/components/language-switcher';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { useBranchDialog } from '@/features/branch/branch-dialog-store';
import { CartButton } from '@/features/cart/components/cart-button';
import { CategoryMenu } from '@/features/catalog/components/category-menu';
import { useActiveShop } from '@/features/shop/use-active-shop';
import { ConcernBrand } from '@/features/site/components/concern-brand';
import { useOpenConcern } from '@/features/site/use-open-concern';
import { ThemeSwitcher } from '@/theme/components/theme-switcher';

/**
 * Header in three bands:
 *  1. top strip (inside a shop): contact details and branches of the business unit;
 *  2. brand band (sticky, frosted glass): logo, branch pill, product search, language, theme
 *     (on phones the search gets its own full-width row);
 *  3. nav bar: "Shop by category", the concerns as pill tabs, help line.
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
    <div className="relative bg-brand-deep text-on-brand/75">
      <div className="container-page flex h-9 items-center gap-6 text-xs">
        {businessUnit.MobileNumber && (
          <a
            href={`tel:${businessUnit.MobileNumber}`}
            className="inline-flex shrink-0 items-center gap-1.5 transition-colors hover:text-on-brand"
          >
            <Phone className="size-3.5 text-accent" />
            {businessUnit.MobileNumber}
          </a>
        )}
        {businessUnit.Email && (
          <a
            href={`mailto:${businessUnit.Email}`}
            className="hidden shrink-0 items-center gap-1.5 transition-colors hover:text-on-brand sm:inline-flex"
          >
            <Mail className="size-3.5 text-accent" />
            {businessUnit.Email}
          </a>
        )}
        {businessUnit.Branches.length > 0 && (
          <p className="ml-auto hidden min-w-0 items-center gap-1.5 truncate md:flex">
            <MapPin className="size-3.5 shrink-0 text-accent" />
            <span className="font-semibold tracking-wide text-on-brand">{t('site.branches')}</span>
            <span className="truncate">{businessUnit.Branches.map((b) => b.BranchName).join('  ·  ')}</span>
          </p>
        )}
      </div>
      {/* gold hairline under the strip */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-px hairline-accent" />
    </div>
  );
}

function BrandBand() {
  const t = useT();
  const { site, businessUnit, branch, canShop } = useActiveShop();
  const openBranchDialog = useBranchDialog((state) => state.open);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-surface/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="container-page flex h-header items-center gap-3 lg:gap-5">
        <Link href={routes.home()} className="group flex shrink-0 items-center gap-3">
          <span className="grid size-12 place-items-center rounded-control bg-media shadow-card ring-1 ring-border/70 transition-transform duration-300 group-hover:-rotate-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={brandConfig.logoSrc} alt="" className="h-9 w-auto" />
          </span>
          <span className="hidden max-w-44 font-display text-lg leading-[1.1] font-semibold tracking-tight sm:block">
            {site.AccountName}
          </span>
        </Link>

        {businessUnit && branch && (
          <button
            type="button"
            onClick={() =>
              openBranchDialog(businessUnit.BusinessUnitID, window.location.pathname + window.location.search)
            }
            className="group flex h-12 min-w-0 items-center gap-2.5 rounded-pill border border-border bg-surface py-1 pr-3 pl-1 text-left transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-card lg:w-56"
            aria-label={`${t('branch.label')}: ${branch.BranchName}. ${t('branch.change')}`}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-pill bg-primary-soft text-primary">
              <MapPin className="size-4" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="text-caption text-muted-foreground">{t('branch.label')}</span>
              <span className="truncate text-sm font-semibold">{branch.BranchName}</span>
            </span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-y-0.5" />
          </button>
        )}

        {businessUnit && canShop ? (
          <HeaderSearch
            businessUnitId={businessUnit.BusinessUnitID}
            className="mx-auto hidden max-w-2xl flex-1 md:flex"
          />
        ) : (
          <div className="flex-1" />
        )}

        <div className="ml-auto flex shrink-0 items-center gap-1.5 md:ml-0">
          <LanguageSwitcher className="max-sm:w-10 max-sm:justify-center max-sm:px-0 max-sm:[&>span]:sr-only" />
          <ThemeSwitcher buttonClassName="rounded-pill border border-border bg-surface hover:border-primary/40" />
          {businessUnit && branch && (
            <CartButton accountId={site.AccountID} businessUnitId={businessUnit.BusinessUnitID} />
          )}
        </div>
      </div>

      {/* phones: search always in view, under the logo row */}
      {businessUnit && canShop && (
        <div className="container-page pb-3 md:hidden">
          <HeaderSearch id={mobileSearchInputId} businessUnitId={businessUnit.BusinessUnitID} compact />
        </div>
      )}
    </header>
  );
}

/** Id of the phone search box: the bottom tab bar's "Search" focuses it. */
export const mobileSearchInputId = 'mobile-search';

/** Product search of the header. Submitting opens the item list with ?search=. */
function HeaderSearch({
  businessUnitId,
  id,
  compact,
  className,
}: {
  businessUnitId: number;
  id?: string;
  compact?: boolean;
  className?: string;
}) {
  const t = useT();
  const router = useRouter();
  // show the current search on the results page
  const current = useSearchParams().get('search') ?? '';

  return (
    <form
      role="search"
      className={cn('relative flex min-w-0', className)}
      onSubmit={(event) => {
        event.preventDefault();
        const search = String(new FormData(event.currentTarget).get('q') ?? '').trim();
        (document.activeElement as HTMLElement | null)?.blur();
        router.push(routes.products(businessUnitId, search ? { search } : undefined));
      }}
    >
      <Search className="pointer-events-none absolute top-1/2 left-4 size-[1.1rem] -translate-y-1/2 text-muted-foreground" />
      <input
        key={current}
        id={id}
        name="q"
        type="search"
        enterKeyHint="search"
        maxLength={100}
        defaultValue={current}
        placeholder={t('catalog.searchPlaceholder')}
        aria-label={t('header.search')}
        className={cn(
          'min-w-0 flex-1 rounded-pill border border-border bg-surface-muted/70 pl-11 text-sm text-foreground transition-[background-color,border-color,box-shadow] placeholder:text-muted-foreground/80 hover:border-foreground/20 focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/12 focus:outline-none',
          compact ? 'h-11 pr-24' : 'h-12 pr-28',
        )}
      />
      <button
        type="submit"
        className={cn(
          'absolute top-1.5 right-1.5 bottom-1.5 rounded-pill bg-primary text-sm font-semibold text-primary-foreground shadow-glow transition-colors hover:bg-primary-hover',
          compact ? 'px-4' : 'px-5',
        )}
      >
        {t('header.search')}
      </button>
    </form>
  );
}

function NavBar() {
  const t = useT();
  const router = useRouter();
  const { site, businessUnit, branch } = useActiveShop();
  const openConcern = useOpenConcern();

  const tabClass = (active: boolean) =>
    cn(
      'inline-flex h-9 shrink-0 items-center gap-2 rounded-pill px-4 text-[13px] font-semibold whitespace-nowrap transition-colors',
      active
        ? 'bg-foreground text-background shadow-sm'
        : 'text-foreground/70 hover:bg-surface-muted hover:text-foreground',
    );

  return (
    <nav aria-label={t('site.ourConcerns')} className="border-b border-border/70 bg-surface">
      <div className="container-page flex h-14 items-center gap-4">
        {businessUnit && branch && (
          <div className="hidden shrink-0 lg:block">
            <CategoryMenu
              scope={{
                accountId: site.AccountID,
                businessUnitId: businessUnit.BusinessUnitID,
                branchId: branch.BranchID,
              }}
            />
          </div>
        )}
        {businessUnit && branch && <span aria-hidden className="hidden h-6 w-px bg-border lg:block" />}

        <div className="-mx-1 scrollbar-none flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-1">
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
                onClick={() => (active ? router.push(routes.shop(bu.BusinessUnitID)) : openConcern(bu))}
                className={tabClass(active)}
              >
                <ConcernBrand businessUnit={bu} />
              </button>
            );
          })}
        </div>

        {businessUnit?.MobileNumber && (
          <a
            href={`tel:${businessUnit.MobileNumber}`}
            className="group hidden shrink-0 items-center gap-2.5 text-[13px] xl:inline-flex"
          >
            <span className="grid size-9 place-items-center rounded-pill bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Headset className="size-4" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-caption text-muted-foreground">{t('header.helpLine')}</span>
              <span className="font-semibold">{businessUnit.MobileNumber}</span>
            </span>
          </a>
        )}
      </div>
    </nav>
  );
}
