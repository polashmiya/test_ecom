/** Store API envelope (backend guide 3): lower-case keys, PascalCase data. */
export interface StoreEnvelope<T> {
  success: boolean;
  message: string;
  errorCode: StoreErrorCode | null;
  data: T | null;
}

export type StoreErrorCode =
  | 'VALIDATION'
  | 'SITE_NOT_FOUND'
  | 'BUSINESS_UNIT_NOT_FOUND'
  | 'BRANCH_NOT_FOUND'
  | 'CATEGORY_NOT_FOUND'
  | 'SUB_CATEGORY_NOT_FOUND'
  | 'HOME_SECTION_NOT_FOUND'
  | 'PRODUCT_NOT_FOUND'
  | 'IMAGE_NOT_FOUND'
  | 'CONCERN_INFO_ONLY'
  | 'PRODUCT_NOT_AVAILABLE'
  | 'SIZE_REQUIRED'
  | 'SIZE_INVALID'
  | 'QUANTITY_INVALID'
  | 'OUT_OF_STOCK'
  | 'STOCK_LIMIT'
  | 'CART_FULL'
  | 'CART_BUSY'
  | 'RATE_LIMITED'
  | 'SERVER_ERROR';

/** Codes the client adds for failures that never reached a Store API envelope. */
export type ClientErrorCode = 'NETWORK' | 'BAD_RESPONSE';

export type QueryParams = Record<string, string | number | boolean | null | undefined>;
