import { productSortOptions, storeConfig, type ProductSort } from '@/config/store';
import { routes, type ListingQuery } from '@/config/routes';
import type { ProductListFilter } from './types';

/** Which list a listing route shows (from the URL path). */
export type ListingSource =
  | { kind: 'all' }
  | { kind: 'category'; categoryId: number; subCategoryId?: number }
  | { kind: 'section'; homeSectionId: number };

interface SearchParamsLike {
  get(name: string): string | null;
}

/** URL query → listing options (search, tag, sort, page), validated. */
export function readListingQuery(
  params: SearchParamsLike,
): Required<Pick<ListingQuery, 'sort' | 'page'>> & ListingQuery {
  const sortParam = params.get('sort');
  const sort: ProductSort = productSortOptions.includes(sortParam as ProductSort)
    ? (sortParam as ProductSort)
    : 'default';
  const pageParam = Number(params.get('page'));
  return {
    search: params.get('search')?.trim().slice(0, 100) || undefined,
    tag: params.get('tag')?.trim().slice(0, 50) || undefined,
    sort,
    page: Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1,
  };
}

export function toProductFilter(source: ListingSource, query: ReturnType<typeof readListingQuery>): ProductListFilter {
  return {
    categoryId: source.kind === 'category' ? source.categoryId : undefined,
    subCategoryId: source.kind === 'category' ? source.subCategoryId : undefined,
    homeSectionId: source.kind === 'section' ? source.homeSectionId : undefined,
    search: query.search,
    tag: query.tag,
    sort: query.sort,
    page: query.page,
    pageSize: storeConfig.listingPageSize,
  };
}

/** URL of a listing source with the given query (selection kept in the URL, S6). */
export function listingHref(businessUnitId: number, source: ListingSource, query?: ListingQuery): string {
  switch (source.kind) {
    case 'category':
      return routes.category(businessUnitId, source.categoryId, source.subCategoryId, query);
    case 'section':
      return routes.section(businessUnitId, source.homeSectionId, query);
    default:
      return routes.products(businessUnitId, query);
  }
}
