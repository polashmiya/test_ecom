'use client';

import Link from 'next/link';
import { ArrowLeft, MapPin, PackageX, Sparkles, Tag, TrendingUp } from 'lucide-react';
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
import { useBranchDialog } from '@/features/branch/branch-dialog-store';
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
      className="group inline-flex h-9 shrink-0 items-center gap-2 self-start rounded-pill border border-border bg-surface pr-4 pl-1.5 text-[13px] font-semibold transition-colors hover:border-primary/40 hover:text-primary"
    >
      <span className="grid size-6 place-items-center rounded-pill bg-surface-muted transition-transform group-hover:-translate-x-0.5">
        <ArrowLeft className="size-3.5" />
      </span>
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
    <div className="container-page flex flex-col gap-12 py-6 lg:gap-16 lg:py-8">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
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

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
        <ProductGallery images={product.ImageUrls} name={product.ItemName} />

        <div className="flex animate-rise flex-col gap-6">
          <div className="flex flex-col gap-3">
            <p className="text-eyebrow text-accent">
              {product.CategoryName}
              {product.SubCategoryName && <span className="text-muted-foreground"> · {product.SubCategoryName}</span>}
            </p>
            <h1 className="font-display text-3xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-[2.6rem]">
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

          <div className="flex flex-col gap-3 rounded-card bg-surface-muted/60 p-5 ring-1 ring-border/60">
            <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
              <Price
                value={product.Price}
                unit={product.UomName}
                className="[&>span:first-child]:font-display [&>span:first-child]:text-4xl [&>span:first-child]:font-semibold"
              />
              <StockStatus
                inStock={product.IsInStock}
                className="rounded-pill bg-surface px-3 py-1.5 text-[13px] shadow-sm ring-1 ring-border/60"
              />
            </div>
            <BranchNote />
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
      </div>

      {product.DetailDescription && (
        <section className="card-surface p-6 sm:p-10">
          <SectionHeading title={t('product.description')} />
          <div className="max-w-3xl">
            <ProductDescription html={product.DetailDescription} />
          </div>
        </section>
      )}

      {product.RelatedProducts.length > 0 && (
        <section>
          <SectionHeading icon={<Sparkles />} title={t('product.relatedTitle')} />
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

/** Prices and stock are per branch: say which one, with a quick way to change it. */
function BranchNote() {
  const t = useT();
  const { businessUnit, branch } = useShop();
  const openBranchDialog = useBranchDialog((state) => state.open);
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted-foreground">
      <MapPin className="size-3.5 shrink-0 text-primary" />
      {t('product.branchNote', { branch: branch.BranchName })}
      {businessUnit.Branches.length > 1 && (
        <button
          type="button"
          onClick={() =>
            openBranchDialog(businessUnit.BusinessUnitID, window.location.pathname + window.location.search)
          }
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t('branch.change')}
        </button>
      )}
    </p>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="container-page grid gap-8 py-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
      <Skeleton className="aspect-square rounded-hero" />
      <div className="flex flex-col gap-4">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-11 w-4/5" />
        <Skeleton className="h-28 w-full rounded-card" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-11 w-44 rounded-pill" />
        <Skeleton className="h-13 w-full rounded-pill" />
      </div>
    </div>
  );
}
