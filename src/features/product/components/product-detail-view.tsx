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
import type { ProductSummary } from '@/features/catalog/types';
import { useProductPreview } from '@/features/catalog/use-product-preview';
import { useLastListing } from '@/features/catalog/last-listing-store';
import { ProductCard } from '@/features/catalog/components/product-card';
import { ProductGrid } from '@/features/catalog/components/product-grid';
import { useShop } from '@/features/shop/shop-context';
import { ProductDescription } from './product-description';
import { ProductGallery } from './product-gallery';
import { PurchasePanel } from './purchase-panel';
import { ShoppingInfoPanel } from './shopping-info-panel';

/** Product page (S7), field use as in the guide's table in 3.6. */
export function ProductDetailView({ itemId }: { itemId: number }) {
  const t = useT();
  const { businessUnit } = useShop();
  const buId = businessUnit.BusinessUnitID;
  const { data: product, error, isPending, refetch } = useProduct(itemId);
  const preview = useProductPreview(itemId);
  const backHref = useLastListing((state) => state.hrefByBusinessUnit[buId]) ?? routes.products(buId);

  useDocumentMeta(
    product ? product.MetaTitle || product.ItemName : null,
    product?.MetaDescription || product?.ShortDescription,
  );

  const backLink = (
    <Link
      href={backHref}
      className="group inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-control text-[13px] font-semibold text-muted-foreground transition-colors duration-300 hover:text-foreground"
    >
      <ArrowLeft className="size-4 transition-transform duration-300 ease-smooth group-hover:-translate-x-1" />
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

  if (isPending) return <ProductDetailSkeleton preview={preview} />;

  return (
    <div className="container-page flex flex-col gap-10 py-4 lg:gap-14 lg:py-6">
      <div className="-mb-5 flex flex-wrap items-center gap-x-5 gap-y-3 lg:-mb-9">
        {backLink}
        <Breadcrumb
          className="min-w-0"
          items={[
            { label: product.BusinessUnitName, href: routes.shop(buId) },
            { label: product.CategoryName, href: routes.category(buId, product.CategoryID) },
            { label: product.SubCategoryName, href: routes.category(buId, product.CategoryID, product.SubCategoryID) },
            { label: product.ItemName },
          ]}
        />
      </div>

      {/* gallery | details (+ shopping info: under the details, or its own column on wide screens) */}
      <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <ProductGallery images={product.ImageUrls} name={product.ItemName} />

        <div className="grid animate-fade-in items-start gap-8 xl:grid-cols-[minmax(0,1fr)_17rem] xl:gap-12">
          <div className="flex max-w-2xl flex-col gap-6">
            <div className="flex flex-col gap-2.5">
              <p className="text-[13px] text-muted-foreground">
                {product.BusinessUnitName} · {product.CategoryName}
              </p>
              <h1 className="text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-[1.85rem]">
                {product.ItemName}
              </h1>
              {(product.IsBestSelling || product.IsFeatured) && (
                <div className="flex flex-wrap gap-1.5">
                  {product.IsBestSelling && (
                    <Badge variant="accent" size="md">
                      <TrendingUp />
                      {t('product.bestSelling')}
                    </Badge>
                  )}
                  {product.IsFeatured && (
                    <Badge variant="soft" size="md">
                      <Sparkles />
                      {t('product.featured')}
                    </Badge>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-y border-border/70 py-4">
              <Price value={product.Price} unit={product.UomName} className="[&>span:first-child]:text-3xl" />
              <StockStatus inStock={product.IsInStock} className="text-[13px]" />
            </div>

            {product.ShortDescription && (
              <p className="text-[15px] leading-relaxed text-foreground/80">{product.ShortDescription}</p>
            )}

            <PurchasePanel key={product.ItemID} product={product} />

            {product.Tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-5">
                <span className="mr-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground">
                  <Tag className="size-4" />
                  {t('product.tags')}
                </span>
                {product.Tags.map((tag) => (
                  <ChipLink key={tag} href={routes.products(buId, { tag })} className="h-8 px-3.5 text-xs">
                    #{tag}
                  </ChipLink>
                ))}
              </div>
            )}
          </div>
          <div className="xl:sticky xl:top-[calc(var(--spacing-header-full)+1.25rem)]">
            <ShoppingInfoPanel product={product} />
          </div>
        </div>
      </div>

      {product.DetailDescription && (
        <section className="reveal card-surface p-5 sm:p-8">
          <SectionHeading title={t('product.description')} />
          <div className="max-w-3xl">
            <ProductDescription html={product.DetailDescription} />
          </div>
        </section>
      )}

      {product.RelatedProducts.length > 0 && (
        <section className="reveal">
          <SectionHeading title={t('product.relatedTitle')} />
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

/**
 * Same columns as the real page, so nothing moves when the product arrives.
 * Coming from a list, the picture, name and price are known and show at once.
 */
function ProductDetailSkeleton({ preview }: { preview?: ProductSummary }) {
  return (
    <div className="container-page flex flex-col gap-10 py-4 lg:gap-14 lg:py-6">
      <Skeleton className="-mb-5 h-4 w-72 max-w-full lg:-mb-9" />
      <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        {preview?.ImageUrl ? (
          <ProductGallery images={[preview.ImageUrl]} name={preview.ItemName} />
        ) : (
          <Skeleton className="aspect-square max-h-[38rem] w-full rounded-hero" />
        )}
        <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_17rem] xl:gap-12">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <Skeleton className="h-3.5 w-40" />
              {preview ? (
                <h1 className="text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-[1.85rem]">
                  {preview.ItemName}
                </h1>
              ) : (
                <Skeleton className="h-8 w-4/5" />
              )}
            </div>
            {preview ? (
              <div className="border-y border-border/70 py-4">
                <Price value={preview.Price} unit={preview.UomName} className="[&>span:first-child]:text-3xl" />
              </div>
            ) : (
              <Skeleton className="h-9 w-32" />
            )}
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-2/3" />
            <div className="flex gap-3">
              <Skeleton className="h-12 w-36" />
              <Skeleton className="h-12 flex-1" />
              <Skeleton className="h-12 flex-1" />
            </div>
          </div>
          <Skeleton className="h-64 rounded-card" />
        </div>
      </div>
    </div>
  );
}
