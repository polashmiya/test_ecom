'use client';

import { PackageOpen, Phone } from 'lucide-react';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { useDocumentMeta } from '@/lib/hooks/use-document-meta';
import { ButtonLink, buttonVariants } from '@/components/ui/button';
import { QueryError } from '@/components/ui/query-error';
import { Skeleton } from '@/components/ui/skeleton';
import { StateMessage } from '@/components/ui/state-message';
import { BannerSlider } from '@/features/banners/components/banner-slider';
import { CategoryBoxes } from '@/features/catalog/components/category-boxes';
import { HomeRow } from '@/features/catalog/components/home-row';
import { ProductCardSkeleton } from '@/features/catalog/components/product-grid';
import { useStorefront } from '@/features/catalog/hooks';
import { useShop } from '../shop-context';
import { CatalogLayout } from './catalog-layout';

/**
 * Business unit home (S5), from one catalog/storefront call: banners,
 * category panel + boxes, then the home rows in admin order. Rows without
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
                <a href={`tel:${phone}`} className={buttonVariants({ shape: 'pill' })}>
                  <Phone />
                  {t('product.callNumber', { number: phone })}
                </a>
              )}
              {site.BusinessUnits.length > 1 && (
                <ButtonLink href={routes.home()} variant="outline" shape="pill">
                  {t('shop.allConcerns')}
                </ButtonLink>
              )}
            </>
          }
        />
      </div>
    );
  }

  return (
    <CatalogLayout categories={data?.Categories} categoriesLoading={isPending} selection={{ kind: 'home' }}>
      {isPending ? (
        <HomeSkeleton />
      ) : (
        <>
          <BannerSlider
            banners={data.Banners}
            fallback={{ title: businessUnit.BusinessUnitName, text: t('banner.fallbackText') }}
          />
          <CategoryBoxes categories={data.Categories.Categories} />
          {data.Rows.length === 0 ? (
            <StateMessage icon={<PackageOpen />} title={t('catalog.noProductsTitle')} text={t('catalog.noRows')} />
          ) : (
            data.Rows.map((row) => <HomeRow key={`${row.RowType}-${row.RowID}`} row={row} />)
          )}
        </>
      )}
    </CatalogLayout>
  );
}

function HomeSkeleton() {
  return (
    <>
      <Skeleton className="h-64 rounded-hero sm:h-72 lg:h-80" />
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-5 xl:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="aspect-[4/5] rounded-card" />
        ))}
      </div>
      <div>
        <Skeleton className="mb-6 h-9 w-64" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 xl:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </>
  );
}
