import { isStoreApiError } from '@/lib/api/errors';
import type { MessageKey, MessageVars } from '@/i18n/translate';
import { storeConfig } from '@/config/store';

/** Friendly text for a refused cart change. The stock message never gives a number. */
const messages: Partial<Record<string, MessageKey>> = {
  PRODUCT_NOT_AVAILABLE: 'cart.error.notAvailable',
  SIZE_REQUIRED: 'product.selectSize',
  SIZE_INVALID: 'cart.error.sizeInvalid',
  QUANTITY_INVALID: 'cart.error.quantityInvalid',
  OUT_OF_STOCK: 'cart.error.outOfStock',
  STOCK_LIMIT: 'cart.error.stockLimit',
  CART_FULL: 'cart.error.full',
  CART_BUSY: 'cart.error.busy',
  CONCERN_INFO_ONLY: 'cart.error.notSelling',
  NETWORK: 'errors.networkText',
};

export function cartErrorText(error: unknown, t: (key: MessageKey, vars?: MessageVars) => string): string {
  if (!isStoreApiError(error)) return t('cart.error.generic');
  if (error.isRateLimited) {
    return t('errors.rateLimitedText', { seconds: error.retryAfterSeconds ?? storeConfig.rateLimitFallbackSeconds });
  }
  return t(messages[error.code] ?? 'cart.error.generic');
}
