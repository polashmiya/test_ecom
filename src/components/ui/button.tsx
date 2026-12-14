import Link from 'next/link';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * The one button style of the storefront. Change the look of every button here.
 * Variants: primary (main action), accent, outline, soft, ghost, onDark (on banners).
 */
export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-150 select-none active:translate-y-px disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover',
        accent: 'bg-accent text-accent-foreground shadow-sm hover:brightness-105',
        outline: 'border border-border bg-surface text-foreground hover:border-primary hover:text-primary',
        soft: 'bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground',
        ghost: 'text-foreground hover:bg-surface-muted',
        onDark: 'bg-white text-neutral-900 shadow-sm hover:bg-white/90',
        onDarkOutline: 'border border-white/50 text-white hover:bg-white/15',
      },
      size: {
        sm: 'h-8 rounded-control px-3 text-[13px]',
        md: 'h-10 rounded-control px-4 text-sm',
        lg: 'h-12 rounded-control px-6 text-[15px]',
        icon: 'size-10 rounded-control',
        'icon-sm': 'size-8 rounded-control',
      },
      shape: {
        default: '',
        pill: 'rounded-pill',
      },
      block: {
        true: 'w-full',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md', shape: 'default' },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;

export function Button({
  className,
  variant,
  size,
  shape,
  block,
  type = 'button',
  ...props
}: ComponentProps<'button'> & ButtonVariantProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size, shape, block }), className)} {...props} />;
}

/** A link that looks like a button. */
export function ButtonLink({
  className,
  variant,
  size,
  shape,
  block,
  ...props
}: ComponentProps<typeof Link> & ButtonVariantProps) {
  return <Link className={cn(buttonVariants({ variant, size, shape, block }), className)} {...props} />;
}
