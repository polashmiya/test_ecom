/**
 * Feature switches for parts the backend has not built yet.
 * Checkout, login / OTP and orders are not built (backend guide 0.2 rule 8): the
 * checkout button stays visible but disabled, and no URL is called for it.
 * Turn a switch on only when its endpoints exist.
 */
export const features = {
  cart: true,
  checkout: false,
} as const;
