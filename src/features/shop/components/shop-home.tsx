'use client';

import { PackageOpen, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { useDocumentMeta } from '@/lib/hooks/use-document-meta';
import { ButtonLink, buttonVariants } from '@/components/ui/button';
import { QueryError } from '@/components/ui/query-error';
import { Skeleton } from '@/components/ui/skeleton';
import { StateMessage } from '@/components/ui/state-message';
import { BannerSlider } from '@/features/banners/components/banner-slider';
import { CategoryBoxes } from '@/features/catalog/components/category-boxes';
import { CategoryColumns } from '@/features/catalog/components/category-columns';
import { homeCategoriesId } from '@/features/catalog/components/category-menu';
import { HomeRow } from '@/features/catalog/components/home-row';
import { ProductCardSkeleton } from '@/features/catalog/components/product-grid';
import { useStorefront } from '@/features/catalog/hooks';
import type { CategoryList } from '@/features/catalog/types';
import { useShop } from '../shop-context';

/**
 * Business unit home (S5), from one catalog/storefront call: banners,
 * category boxes, then the home rows in admin order. Rows without
 * products are already left out by the API. Re-fetched on branch change.
 */
export function ShopHome() {
  const t = useT();
  const { site, businessUnit, branch } = useShop();
  const { data, error, isPending, refetch } = useStorefront();
  const unitName = businessUnit.BusinessUnitName;
  useDocumentMeta(unitName === site.AccountName ? unitName : `${unitName} | ${site.AccountName}`);

  if (error && !data) {
    return (
      <div className="container-page py-10">
        <QueryError error={error} onRetry={() => refetch()} />
      </div>
    );
  }

  // A concern whose products are not on the site yet: no empty category panel.
  if (data && data.Categories.TotalProductCount === 0) {
    const phone = branch.MobileNumber || businessUnit.MobileNumber;
    return (
      <div className="container-page flex flex-col gap-6 py-6 lg:py-8">
        {data.Banners.length > 0 && (
          <BannerSlider
            banners={data.Banners}
            fallback={{ title: businessUnit.BusinessUnitName, text: t('banner.fallbackText') }}
          />
        )}
        <StateMessage
          className="min-h-[45dvh] justify-center"
          icon={<PackageOpen />}
          title={t('shop.comingSoonTitle')}
          text={t('shop.comingSoonText', { name: businessUnit.BusinessUnitName })}
          action={
            <>
              {phone && (
                <a href={`tel:${phone}`} className={buttonVariants()}>
                  <Phone />
                  {t('product.callNumber', { number: phone })}
                </a>
              )}
              {site.BusinessUnits.length > 1 && (
                <ButtonLink href={routes.home()} variant="outline">
                  {t('shop.allConcerns')}
                </ButtonLink>
              )}
            </>
          }
        />
      </div>
    );
  }

  if (isPending) return <HomeSkeleton />;

  return (
    <div className="container-page flex animate-fade-in flex-col gap-10 pb-6">
      <HomeTop categories={data.Categories}>
        <BannerSlider
          className="lg:flex-1"
          banners={data.Banners}
          fallback={{ title: businessUnit.BusinessUnitName, text: t('banner.fallbackText') }}
        />
        <CategoryBoxes categories={data.Categories.Categories} />
      </HomeTop>
      {data.Rows.length === 0 ? (
        <StateMessage icon={<PackageOpen />} title={t('catalog.noProductsTitle')} text={t('catalog.noRows')} />
      ) : (
        data.Rows.map((row) => <HomeRow key={`${row.RowType}-${row.RowID}`} row={row} />)
      )}
    </div>
  );
}

/** Height of the open category panel, in rows of 2.625rem; a longer list scrolls inside it. */
const MAX_PANEL_ROWS = 15;

/**
 * First screen of the home. On desktop the category panel is open on the left,
 * directly under "Shop by category", and scrolls away with the page; everything
 * below this block uses the full width.
 */
function HomeTop({ categories, children }: { categories?: CategoryList; children: ReactNode }) {
  const { businessUnit } = useShop();
  const rows = Math.min((categories?.Categories.length ?? MAX_PANEL_ROWS) + 1, MAX_PANEL_ROWS);
  return (
    <div className="grid gap-5 lg:grid-cols-[16rem_minmax(0,1fr)]">
      {/* the panel fills the row, so it always ends level with the banner and tiles */}
      <div className="relative z-20 hidden lg:block" style={{ minHeight: `${rows * 2.625 + 1}rem` }}>
        {categories ? (
          <CategoryColumns
            id={homeCategoriesId}
            data={categories}
            buId={businessUnit.BusinessUnitID}
            className="absolute! inset-0"
          />
        ) : (
          <div className="absolute inset-0 overflow-hidden card-surface rounded-t-none py-2">
            {Array.from({ length: rows }, (_, i) => (
              <div key={i} className="flex h-10.5 items-center gap-3 px-4">
                <Skeleton className="size-5" />
                <Skeleton className="h-3" style={{ width: `${35 + ((i * 17) % 35)}%` }} />
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-6 pt-4">{children}</div>
    </div>
  );
}

function HomeSkeleton() {
  return (
    <div className="container-page flex flex-col gap-10 pb-6">
      <HomeTop>
        <Skeleton className="h-64 rounded-hero sm:h-72 lg:h-auto lg:flex-1" />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {Array.from({ length: 12 }, (_, i) => (
            <Skeleton key={i} className="h-15 rounded-card" />
          ))}
        </div>
      </HomeTop>
      <div>
        <Skeleton className="mb-4 h-7 w-56" />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
