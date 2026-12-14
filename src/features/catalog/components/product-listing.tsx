'use client';

import { ArrowUpDown, FolderX, PackageSearch, Search } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { productSortOptions, type ProductSort } from '@/config/store';
import { routes } from '@/config/routes';
import { useI18n } from '@/i18n/i18n-provider';
import { hasErrorCode } from '@/lib/api/errors';
import { useDocumentMeta } from '@/lib/hooks/use-document-meta';
import { cn } from '@/lib/utils/cn';
import { Breadcrumb, type BreadcrumbItem } from '@/components/ui/breadcrumb';
import { ButtonLink } from '@/components/ui/button';
import { ChipLink } from '@/components/ui/chip';
import { Input, Select } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { QueryError } from '@/components/ui/query-error';
import { Skeleton } from '@/components/ui/skeleton';
import { StateMessage } from '@/components/ui/state-message';
import { CatalogLayout } from '@/features/shop/components/catalog-layout';
import { useShop } from '@/features/shop/shop-context';
import { useCategories, useProducts } from '../hooks';
import { useLastListing } from '../last-listing-store';
import { listingHref, readListingQuery, toProductFilter, type ListingSource } from '../listing';
import type { PanelSelection } from './category-panel';
import { ProductCard } from './product-card';
import { ProductCardSkeleton, ProductGrid } from './product-grid';

/**
 * Item list (S6) for "All products", a category, a sub-category, a home
 * section ("See all"), a search or a tag. Selection, sort and page live in the
 * URL, so a reload or a shared link shows the same list.
 */
export function ProductListing({ source }: { source: ListingSource }) {
  const { t, formatNumber } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { businessUnit } = useShop();
  const buId = businessUnit.BusinessUnitID;
  const remember = useLastListing((state) => state.remember);

  const query = useMemo(() => readListingQuery(searchParams), [searchParams]);
  const filter = useMemo(() => toProductFilter(source, query), [source, query]);
  const categoriesQuery = useCategories();
  const productsQuery = useProducts(filter);
  const result = productsQuery.data;

  const queryString = searchParams.toString();
  useEffect(() => {
    remember(buId, queryString ? `${pathname}?${queryString}` : pathname);
  }, [buId, pathname, queryString, remember]);

  // Names for breadcrumb, title and chips: the 3.3 category tree first, then the list response.
  const category =
    source.kind === 'category'
      ? categoriesQuery.data?.Categories.find((c) => c.CategoryID === source.categoryId)
      : undefined;
  const subCategories = category?.SubCategories ?? result?.SubCategories ?? [];
  const categoryName = category?.CategoryName ?? result?.CategoryName ?? null;
  const subCategoryName =
    source.kind === 'category' && source.subCategoryId
      ? (subCategories.find((s) => s.SubCategoryID === source.subCategoryId)?.SubCategoryName ??
        result?.SubCategoryName ??
        null)
      : null;

  const baseTitle =
    source.kind === 'section'
      ? result?.HomeSectionName
      : source.kind === 'category'
        ? (subCategoryName ?? categoryName)
        : t('catalog.allProducts');
  const title = query.search
    ? t('catalog.searchResultsFor', { query: query.search })
    : query.tag
      ? t('catalog.tagTitle', { tag: query.tag })
      : baseTitle;
  useDocumentMeta(title ? `${title} | ${businessUnit.BusinessUnitName}` : null);

  const breadcrumb: BreadcrumbItem[] = [{ label: businessUnit.BusinessUnitName, href: routes.shop(buId) }];
  if (source.kind === 'category' && categoryName) {
    breadcrumb.push({ label: categoryName, href: routes.category(buId, source.categoryId) });
    if (subCategoryName) breadcrumb.push({ label: subCategoryName });
  } else if (source.kind === 'section' && result?.HomeSectionName) {
    breadcrumb.push({ label: result.HomeSectionName });
  } else if (source.kind === 'all') {
    breadcrumb.push({ label: t('catalog.allProducts'), href: routes.products(buId) });
  }
  if (query.search || query.tag) breadcrumb.push({ label: title ?? '' });

  const selection: PanelSelection =
    source.kind === 'category'
      ? { kind: 'category', categoryId: source.categoryId, subCategoryId: source.subCategoryId }
      : source.kind === 'all' && !query.search && !query.tag
        ? { kind: 'all' }
        : { kind: 'other' };

  const goTo = (next: Parameters<typeof listingHref>[2]) => router.push(listingHref(buId, source, next));

  const notFoundError = hasErrorCode(
    productsQuery.error,
    'CATEGORY_NOT_FOUND',
    'SUB_CATEGORY_NOT_FOUND',
    'HOME_SECTION_NOT_FOUND',
  );

  return (
    <CatalogLayout
      categories={categoriesQuery.data}
      categoriesLoading={categoriesQuery.isPending}
      selection={selection}
    >
      {notFoundError ? (
        <StateMessage
          icon={<FolderX />}
          title={t(
            hasErrorCode(productsQuery.error, 'SUB_CATEGORY_NOT_FOUND')
              ? 'catalog.subCategoryNotFoundTitle'
              : hasErrorCode(productsQuery.error, 'HOME_SECTION_NOT_FOUND')
                ? 'catalog.sectionNotFoundTitle'
                : 'catalog.categoryNotFoundTitle',
          )}
          text={t('catalog.notFoundText')}
          action={<ButtonLink href={routes.products(buId)}>{t('catalog.goToAllProducts')}</ButtonLink>}
        />
      ) : (
        <section className="flex flex-col gap-5">
          <header className="flex flex-col gap-4">
            <Breadcrumb items={breadcrumb} />
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
              {title ? (
                <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
                  {title}
                </h1>
              ) : (
                <Skeleton className="h-10 w-72" />
              )}
              {result && result.TotalCount > 0 && (
                <span className="rounded-pill bg-primary-soft px-3 py-1 text-xs font-semibold text-primary tabular-nums">
                  {result.TotalCount === 1
                    ? t('catalog.itemCountOne')
                    : t('catalog.itemCount', { count: formatNumber(result.TotalCount) })}
                </span>
              )}
            </div>

            {source.kind === 'category' && subCategories.length > 0 && (
              <div className="-mx-1 scrollbar-none flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap">
                <ChipLink
                  href={routes.category(buId, source.categoryId, null, { sort: query.sort })}
                  active={!source.subCategoryId}
                >
                  {t('catalog.allOf', { name: categoryName ?? '' })}
                </ChipLink>
                {subCategories.map((sub) => (
                  <ChipLink
                    key={sub.SubCategoryID}
                    href={routes.category(buId, source.categoryId, sub.SubCategoryID, { sort: query.sort })}
                    active={source.subCategoryId === sub.SubCategoryID}
                  >
                    {sub.SubCategoryName}
                  </ChipLink>
                ))}
              </div>
            )}

            <div className="flex flex-col gap-3 card-surface p-2.5 sm:flex-row sm:items-center">
              <form
                role="search"
                className="relative flex-1"
                onSubmit={(event) => {
                  event.preventDefault();
                  const value = String(new FormData(event.currentTarget).get('search') ?? '').trim();
                  goTo({ search: value || undefined, tag: query.tag, sort: query.sort });
                }}
              >
                <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  key={query.search ?? ''}
                  name="search"
                  type="search"
                  maxLength={100}
                  defaultValue={query.search}
                  placeholder={
                    source.kind === 'category' && (subCategoryName ?? categoryName)
                      ? t('catalog.searchIn', { name: subCategoryName ?? categoryName ?? '' })
                      : t('catalog.searchPlaceholder')
                  }
                  aria-label={t('header.search')}
                  className="rounded-pill pl-10"
                />
              </form>
              <label className="flex items-center gap-2.5 text-sm text-muted-foreground sm:pr-1">
                <ArrowUpDown className="size-4 shrink-0" aria-hidden />
                <span className="font-medium whitespace-nowrap">{t('catalog.sortLabel')}</span>
                <Select
                  value={query.sort}
                  onChange={(event) =>
                    goTo({ search: query.search, tag: query.tag, sort: event.target.value as ProductSort })
                  }
                  className="w-auto min-w-48 flex-1 rounded-pill text-foreground sm:flex-none"
                >
                  {productSortOptions.map((option) => (
                    <option key={option} value={option}>
                      {t(`catalog.sort.${option}`)}
                    </option>
                  ))}
                </Select>
              </label>
            </div>
          </header>

          {productsQuery.isPending ? (
            <ProductGrid>
              {Array.from({ length: 10 }, (_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </ProductGrid>
          ) : productsQuery.isError && !result ? (
            <QueryError error={productsQuery.error} onRetry={() => productsQuery.refetch()} />
          ) : result && result.Items.length === 0 ? (
            <StateMessage
              icon={<PackageSearch />}
              title={t('catalog.noProductsTitle')}
              text={t('catalog.noProductsText')}
              action={
                (query.search || query.tag) && (
                  <ButtonLink variant="outline" href={listingHref(buId, source, { sort: query.sort })}>
                    {t('catalog.clearSearch')}
                  </ButtonLink>
                )
              }
            />
          ) : result ? (
            <>
              <p className="-mt-1 text-[13px] font-medium text-muted-foreground" aria-live="polite">
                {t('catalog.showing', {
                  from: formatNumber((result.Page - 1) * result.PageSize + 1),
                  to: formatNumber((result.Page - 1) * result.PageSize + result.Items.length),
                  total: formatNumber(result.TotalCount),
                })}
              </p>
              <ProductGrid className={cn('transition-opacity', productsQuery.isPlaceholderData && 'opacity-60')}>
                {result.Items.map((product) => (
                  <ProductCard key={product.ItemID} product={product} />
                ))}
              </ProductGrid>
              <Pagination
                className="mt-6"
                page={result.Page}
                totalPages={result.TotalPages}
                hrefForPage={(page) => listingHref(buId, source, { ...query, page })}
              />
            </>
          ) : null}
        </section>
      )}
    </CatalogLayout>
  );
}
