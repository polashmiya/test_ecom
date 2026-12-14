/**
 * Feature switches for parts the backend has not built yet.
 * Backend guide, section 0.2 rule 8: cart, checkout, login / OTP and orders are
 * not built. Their buttons stay visible but disabled, and no URL is called for them.
 * Turn a switch on only when its endpoints exist.
 */
export const features = {
  cart: false,
} as const;
