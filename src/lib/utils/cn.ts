import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * tailwind-merge needs to know the design-token names from globals.css,
 * otherwise `rounded-card rounded-pill` would keep both classes.
 * Keep these lists in step with the @theme blocks.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ['hero', 'card', 'inner', 'control', 'pill'],
      shadow: ['card', 'card-hover', 'popover', 'lift', 'glow', 'glow-accent'],
      color: [
        'background',
        'surface',
        'surface-muted',
        'foreground',
        'muted-foreground',
        'border',
        'primary',
        'primary-hover',
        'primary-foreground',
        'primary-soft',
        'accent',
        'accent-foreground',
        'brand-deep',
        'on-brand',
        'media',
        'price',
        'success',
        'success-soft',
        'danger',
        'danger-soft',
        'ring',
      ],
    },
  },
});

/** Joins class names and lets later Tailwind classes override earlier ones. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
