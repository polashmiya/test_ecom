import { storeGet } from '@/lib/api/client';
import type { ShopScope } from '@/lib/query/keys';
import type { CategoryList, ProductDetail, ProductListFilter, ProductListResult, Storefront } from './types';

/** 3.9 — banners, pop-up, categories (with branch stock counts) and home rows. */
export function fetchStorefront(scope: ShopScope, perRow: number, signal?: AbortSignal) {
  return storeGet<Storefront>('/catalog/storefront', { ...scope, perRow }, { signal });
}

/** 3.3 — the "All Category" panel and the category boxes. */
export function fetchCategories(scope: ShopScope, signal?: AbortSignal) {
  return storeGet<CategoryList>('/catalog/categories', { ...scope }, { signal });
}

/** 3.5 — paginated item list for "All products", a category, sub-category, home section, search or tag. */
export function fetchProducts(scope: ShopScope, filter: ProductListFilter, signal?: AbortSignal) {
  return storeGet<ProductListResult>(
    '/catalog/products',
    {
      ...scope,
      categoryId: filter.categoryId,
      subCategoryId: filter.subCategoryId,
      homeSectionId: filter.homeSectionId,
      search: filter.search,
      tag: filter.tag,
      sort: filter.sort === 'default' ? undefined : filter.sort,
      page: filter.page,
      pageSize: filter.pageSize,
    },
    { signal },
  );
}

/** 3.6 — product detail. */
export function fetchProduct(scope: ShopScope, itemId: number, signal?: AbortSignal) {
  return storeGet<ProductDetail>(`/catalog/products/${itemId}`, { ...scope }, { signal });
}
