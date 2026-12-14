/** Start-up loader designs (preview: /dev/loaders in development). */
export const startupLoaders = ['skeleton', 'logo', 'spinner', 'topbar'] as const;
export type StartupLoader = (typeof startupLoaders)[number];

/**
 * Storefront behaviour settings. Values here are UI choices, not data:
 * everything shown to the customer comes from the Store API.
 */
export const storeConfig = {
  /** Design shown while the site loads: skeleton | logo | spinner | topbar. */
  startupLoader: 'skeleton' as StartupLoader,

  /** Currency symbol shown before every price (API prices are in taka). */
  currencySymbol: '৳',

  /** Products per home row (`perRow` of catalog/storefront, 1–30). */
  homeRowProductCount: 5,

  /** Products per page on the item list (`pageSize` of catalog/products, max 60). */
  listingPageSize: 20,

  /** Banner slider auto-advance interval. */
  bannerIntervalMs: 6000,

  /** Quantity step for items sold by weight / length (`AllowDecimalQuantity`). */
  decimalQuantityStep: 0.5,

  /** Fallback wait when a 429 response has no readable Retry-After header. */
  rateLimitFallbackSeconds: 60,

  /** Prefix for every localStorage / sessionStorage key this app writes. */
  storagePrefix: 'sf',
} as const;

/** Sort options of catalog/products, in the order shown in the dropdown. */
export const productSortOptions = ['default', 'name', 'price-asc', 'price-desc', 'newest'] as const;
export type ProductSort = (typeof productSortOptions)[number];
