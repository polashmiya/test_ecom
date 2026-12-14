import type { ProductSort } from './store';

/** Query-string options shared by every product list route. */
export interface ListingQuery {
  search?: string;
  tag?: string;
  sort?: ProductSort;
  page?: number;
}

function withQuery(path: string, query?: ListingQuery): string {
  if (!query) return path;
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.tag) params.set('tag', query.tag);
  if (query.sort && query.sort !== 'default') params.set('sort', query.sort);
  if (query.page && query.page > 1) params.set('page', String(query.page));
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

/** Every URL of the storefront is built here. */
export const routes = {
  home: () => '/',
  shop: (businessUnitId: number) => `/shop/${businessUnitId}`,
  products: (businessUnitId: number, query?: ListingQuery) => withQuery(`/shop/${businessUnitId}/products`, query),
  category: (businessUnitId: number, categoryId: number, subCategoryId?: number | null, query?: ListingQuery) =>
    withQuery(
      subCategoryId
        ? `/shop/${businessUnitId}/category/${categoryId}/${subCategoryId}`
        : `/shop/${businessUnitId}/category/${categoryId}`,
      query,
    ),
  section: (businessUnitId: number, homeSectionId: number, query?: ListingQuery) =>
    withQuery(`/shop/${businessUnitId}/section/${homeSectionId}`, query),
  product: (businessUnitId: number, itemId: number) => `/shop/${businessUnitId}/product/${itemId}`,
} as const;
