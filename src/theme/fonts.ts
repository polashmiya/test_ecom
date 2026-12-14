import { Fraunces, Hind_Siliguri, Plus_Jakarta_Sans } from 'next/font/google';

/**
 * Body font. To change it, import another family from next/font/google here;
 * it is exposed as the CSS variable --font-body and used by Tailwind's `font-sans`.
 */
export const bodyFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

/**
 * Display font for headings, banner titles and prices (`font-display`).
 * Exposed as --font-display-face.
 */
export const displayFont = Fraunces({
  subsets: ['latin'],
  variable: '--font-display-face',
  display: 'swap',
  axes: ['opsz'],
});

/**
 * Fallback for Bengali script: the taka sign (৳) today, Bangla UI text once a
 * Bangla dictionary is added (src/i18n). Same font as the current shop.
 */
export const bengaliFont = Hind_Siliguri({
  subsets: ['bengali'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-bengali',
  display: 'swap',
});
