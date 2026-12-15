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
import { ApiImage } from '@/components/ui/api-image';
import { Breadcrumb, type BreadcrumbItem } from '@/components/ui/breadcrumb';
import { ButtonLink } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { QueryError } from '@/components/ui/query-error';
import { Skeleton } from '@/components/ui/skeleton';
import { SmoothLink } from '@/components/ui/smooth-link';
import { StateMessage } from '@/components/ui/state-message';
import { useShop } from '@/features/shop/shop-context';
import { useCategories, useProducts } from '../hooks';
import { useLastListing } from '../last-listing-store';
import { listingHref, readListingQuery, toProductFilter, type ListingSource } from '../listing';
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

  // Names and pictures for breadcrumb, title and tiles: the 3.3 category tree first, then the list response.
  const category =
    source.kind === 'category'
      ? categoriesQuery.data?.Categories.find((c) => c.CategoryID === source.categoryId)
      : undefined;
  const subCategories = category?.SubCategories ?? result?.SubCategories ?? [];
  const categoryName = category?.CategoryName ?? result?.CategoryName ?? null;
  const activeSub =
    source.kind === 'category' && source.subCategoryId
      ? subCategories.find((s) => s.SubCategoryID === source.subCategoryId)
      : undefined;
  const titleImage = activeSub?.ImageUrl ?? category?.ImageUrl;
  // picture tiles once the admin has added pictures, slim text chips until then
  const hasSubImages = subCategories.some((sub) => sub.ImageUrl);
  const subCategoryName =
    source.kind === 'category' && source.subCategoryId
      ? (activeSub?.SubCategoryName ?? result?.SubCategoryName ?? null)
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

  const goTo = (next: Parameters<typeof listingHref>[2]) =>
    router.push(listingHref(buId, source, next), { scroll: false });

  const notFoundError = hasErrorCode(
    productsQuery.error,
    'CATEGORY_NOT_FOUND',
    'SUB_CATEGORY_NOT_FOUND',
    'HOME_SECTION_NOT_FOUND',
  );

  return (
    <div className="animate-fade-in">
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
          <header className="flex flex-col gap-5">
            <Breadcrumb items={breadcrumb} />

            {/* title, with the category's (or sub-category's) picture */}
            <div className="flex items-center gap-4 sm:gap-5">
              {titleImage && (
                <ApiImage
                  path={titleImage}
                  alt=""
                  className="size-16 shrink-0 rounded-card ring-1 ring-border/60 sm:size-20"
                />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                {source.kind === 'category' && subCategoryName && categoryName && (
                  <p className="text-eyebrow text-accent">{categoryName}</p>
                )}
                {title ? (
                  <h1 className="font-display text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-3xl">
                    {title}
                  </h1>
                ) : (
                  <Skeleton className="h-10 w-72 max-w-full" />
                )}
              </div>
              {result && result.TotalCount > 0 && (
                <span className="hidden shrink-0 text-sm text-muted-foreground tabular-nums sm:inline">
                  {result.TotalCount === 1
                    ? t('catalog.itemCountOne')
                    : t('catalog.itemCount', { count: formatNumber(result.TotalCount) })}
                </span>
              )}
            </div>

            {/* sub-categories ("All …" first) */}
            {source.kind === 'category' && subCategories.length > 0 && (
              <ul className="-mx-1 scrollbar-none flex gap-2.5 overflow-x-auto px-1 py-1">
                <SubCategoryTile
                  showImage={hasSubImages}
                  href={routes.category(buId, source.categoryId, null, { sort: query.sort })}
                  label={t('catalog.allOf', { name: categoryName ?? '' })}
                  imageUrl={category?.ImageUrl ?? null}
                  count={category ? category.ProductCount : null}
                  active={!source.subCategoryId}
                />
                {subCategories.map((sub) => (
                  <SubCategoryTile
                    showImage={hasSubImages}
                    key={sub.SubCategoryID}
                    href={routes.category(buId, source.categoryId, sub.SubCategoryID, { sort: query.sort })}
                    label={sub.SubCategoryName}
                    imageUrl={sub.ImageUrl}
                    count={sub.ProductCount}
                    active={source.subCategoryId === sub.SubCategoryID}
                  />
                ))}
              </ul>
            )}

            <form
              role="search"
              className="relative"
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
                enterKeyHint="search"
                maxLength={100}
                defaultValue={query.search}
                placeholder={
                  source.kind === 'category' && (subCategoryName ?? categoryName)
                    ? t('catalog.searchIn', { name: subCategoryName ?? categoryName ?? '' })
                    : t('catalog.searchPlaceholder')
                }
                aria-label={t('header.search')}
                className="bg-surface pl-10"
              />
            </form>

            {/* result count + sort: one-click pills on tablet and up, a dropdown on phones */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13px] font-medium text-muted-foreground" aria-live="polite">
                {result && result.Items.length > 0
                  ? t('catalog.showing', {
                      from: formatNumber((result.Page - 1) * result.PageSize + 1),
                      to: formatNumber((result.Page - 1) * result.PageSize + result.Items.length),
                      total: formatNumber(result.TotalCount),
                    })
                  : ' '}
              </p>
              <div
                role="group"
                aria-label={t('catalog.sortLabel')}
                className="hidden items-center gap-1 rounded-control bg-surface-muted p-1 ring-1 ring-border/60 md:flex"
              >
                <ArrowUpDown className="mx-2 size-4 text-muted-foreground" aria-hidden />
                {productSortOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={query.sort === option}
                    onClick={() => goTo({ search: query.search, tag: query.tag, sort: option })}
                    className={cn(
                      'h-8 rounded-[0.35rem] px-3.5 text-[13px] font-semibold whitespace-nowrap transition-colors',
                      query.sort === option
                        ? 'bg-surface text-foreground shadow-card'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {t(`catalog.sort.${option}`)}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-sm text-muted-foreground md:hidden">
                <ArrowUpDown className="size-4 shrink-0" aria-hidden />
                <span className="sr-only">{t('catalog.sortLabel')}</span>
                <Select
                  value={query.sort}
                  onChange={(event) =>
                    goTo({ search: query.search, tag: query.tag, sort: event.target.value as ProductSort })
                  }
                  className="h-10 w-auto text-foreground"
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
              <ProductGrid
                // other products play the entrance again; the old ones stay, dimmed, until then
                key={`${result.Page}-${result.TotalCount}-${result.Items[0].ItemID}-${result.Items[result.Items.length - 1].ItemID}`}
                className={cn(
                  'stagger transition-opacity duration-300',
                  productsQuery.isPlaceholderData && 'opacity-50',
                )}
              >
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
    </div>
  );
}

/** A sub-category (or "All …") above the item list; its count matches the list's total. */
function SubCategoryTile({
  href,
  label,
  imageUrl,
  showImage,
  count,
  active,
}: {
  href: string;
  label: string;
  imageUrl: string | null;
  showImage: boolean;
  count: number | null;
  active: boolean;
}) {
  const { t, formatNumber } = useI18n();
  if (!showImage) {
    return (
      <li className="shrink-0">
        <SmoothLink
          href={href}
          aria-current={active ? 'page' : undefined}
          className={cn(
            'inline-flex h-10 items-center gap-2 rounded-control border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-300',
            active
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-surface text-foreground/80 hover:border-foreground/30 hover:text-foreground',
          )}
        >
          {label}
          {count !== null && <span className="text-[11px] tabular-nums opacity-60">{formatNumber(count)}</span>}
        </SmoothLink>
      </li>
    );
  }
  return (
    <li className="w-24 shrink-0 sm:w-28">
      <SmoothLink
        href={href}
        aria-current={active ? 'page' : undefined}
        className="group flex flex-col items-center gap-2 text-center"
      >
        <span
          className={cn(
            'block aspect-square w-full overflow-hidden rounded-card bg-surface-muted transition-[box-shadow] duration-300',
            active ? 'shadow-glow ring-2 ring-primary' : 'ring-1 ring-border/70 group-hover:ring-primary/40',
          )}
        >
          <ApiImage
            path={imageUrl}
            alt=""
            className="size-full transition-transform duration-500 group-hover:scale-[1.06]"
          />
        </span>
        <span
          className={cn(
            'line-clamp-2 text-[12.5px] leading-tight font-semibold',
            active ? 'text-primary' : 'text-foreground/85 group-hover:text-foreground',
          )}
        >
          {label}
        </span>
        {count !== null && (
          <span className="-mt-1 text-[11px] text-muted-foreground tabular-nums">
            {count === 1 ? t('catalog.itemCountOne') : t('catalog.itemCount', { count: formatNumber(count) })}
          </span>
        )}
      </SmoothLink>
    </li>
  );
}
