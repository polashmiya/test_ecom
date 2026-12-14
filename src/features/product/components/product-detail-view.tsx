'use client';

import Link from 'next/link';
import { ArrowLeft, PackageX, Sparkles, Tag, TrendingUp } from 'lucide-react';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { hasErrorCode } from '@/lib/api/errors';
import { useDocumentMeta } from '@/lib/hooks/use-document-meta';
import { Badge } from '@/components/ui/badge';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { ButtonLink } from '@/components/ui/button';
import { ChipLink } from '@/components/ui/chip';
import { Price } from '@/components/ui/price';
import { QueryError } from '@/components/ui/query-error';
import { SectionHeading } from '@/components/ui/section-heading';
import { Skeleton } from '@/components/ui/skeleton';
import { StateMessage } from '@/components/ui/state-message';
import { StockStatus } from '@/components/ui/stock-status';
import { useProduct } from '@/features/catalog/hooks';
import { useLastListing } from '@/features/catalog/last-listing-store';
import { ProductCard } from '@/features/catalog/components/product-card';
import { ProductGrid } from '@/features/catalog/components/product-grid';
import { useShop } from '@/features/shop/shop-context';
import { ProductDescription } from './product-description';
import { ProductGallery } from './product-gallery';
import { PurchasePanel } from './purchase-panel';

/** Product page (S7), field use as in the guide's table in 3.6. */
export function ProductDetailView({ itemId }: { itemId: number }) {
  const t = useT();
  const { businessUnit } = useShop();
  const buId = businessUnit.BusinessUnitID;
  const { data: product, error, isPending, refetch } = useProduct(itemId);
  const backHref = useLastListing((state) => state.hrefByBusinessUnit[buId]) ?? routes.products(buId);

  useDocumentMeta(
    product ? product.MetaTitle || product.ItemName : null,
    product?.MetaDescription || product?.ShortDescription,
  );

  const backLink = (
    <Link
      href={backHref}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
    >
      <ArrowLeft className="size-4" />
      {t('product.backToProducts')}
    </Link>
  );

  if (hasErrorCode(error, 'PRODUCT_NOT_FOUND')) {
    return (
      <div className="container-page py-8">
        {backLink}
        <StateMessage
          icon={<PackageX />}
          title={t('product.notFoundTitle')}
          text={t('product.notFoundText')}
          action={<ButtonLink href={routes.products(buId)}>{t('catalog.goToAllProducts')}</ButtonLink>}
        />
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="container-page py-8">
        {backLink}
        <QueryError error={error} onRetry={() => refetch()} />
      </div>
    );
  }

  if (isPending) return <ProductDetailSkeleton />;

  return (
    <div className="container-page flex flex-col gap-10 py-5 lg:py-7">
      <div className="flex flex-col gap-3">
        {backLink}
        <Breadcrumb
          items={[
            { label: product.BusinessUnitName, href: routes.shop(buId) },
            { label: product.CategoryName, href: routes.category(buId, product.CategoryID) },
            { label: product.SubCategoryName, href: routes.category(buId, product.CategoryID, product.SubCategoryID) },
            { label: product.ItemName },
          ]}
        />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery images={product.ImageUrls} name={product.ItemName} />

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            {(product.IsBestSelling || product.IsFeatured) && (
              <div className="flex flex-wrap gap-1.5">
                {product.IsBestSelling && (
                  <Badge variant="accent" size="md">
                    <TrendingUp />
                    {t('product.bestSelling')}
                  </Badge>
                )}
                {product.IsFeatured && (
                  <Badge variant="primary" size="md">
                    <Sparkles />
                    {t('product.featured')}
                  </Badge>
                )}
              </div>
            )}
            <h1 className="text-2xl leading-tight font-extrabold tracking-tight [text-wrap:balance] sm:text-3xl">
              {product.ItemName}
            </h1>
            <p className="text-sm text-muted-foreground">
              {product.BusinessUnitName} · {product.CategoryName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-border py-4">
            <Price value={product.Price} unit={product.UomName} className="[&>span:first-child]:text-3xl" />
            <StockStatus inStock={product.IsInStock} className="text-sm" />
          </div>

          {product.ShortDescription && <p className="font-semibold text-foreground/90">{product.ShortDescription}</p>}

          <PurchasePanel key={product.ItemID} product={product} />

          {product.Tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-sm font-semibold">
                <Tag className="size-4" />
                {t('product.tags')}
              </span>
              {product.Tags.map((tag) => (
                <ChipLink key={tag} href={routes.products(buId, { tag })} className="h-8 px-3 text-xs">
                  {tag}
                </ChipLink>
              ))}
            </div>
          )}
        </div>
      </div>

      {product.DetailDescription && (
        <section className="rounded-card border border-border bg-surface p-5 sm:p-7">
          <SectionHeading align="start" title={t('product.description')} />
          <ProductDescription html={product.DetailDescription} />
        </section>
      )}

      {product.RelatedProducts.length > 0 && (
        <section>
          <SectionHeading align="start" title={t('product.relatedTitle')} />
          <ProductGrid>
            {product.RelatedProducts.map((related) => (
              <ProductCard key={related.ItemID} product={related} />
            ))}
          </ProductGrid>
        </section>
      )}
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="container-page grid gap-8 py-7 lg:grid-cols-2 lg:gap-12">
      <Skeleton className="aspect-square rounded-card" />
      <div className="flex flex-col gap-4">
        <Skeleton className="h-9 w-4/5" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-12 w-1/2" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-11 w-40" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}
