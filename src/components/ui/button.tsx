import Link from 'next/link';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * The one button style of the storefront. Change the look of every button here.
 * Variants: primary (main action), accent, outline, soft, ghost, onDark (on banners).
 */
export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 font-semibold tracking-[-0.005em] whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform,filter] duration-200 select-none active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 disabled:shadow-none aria-disabled:pointer-events-none aria-disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground shadow-glow hover:bg-primary-hover',
        accent: 'bg-accent text-accent-foreground shadow-glow-accent hover:brightness-105',
        outline: 'border border-border bg-surface text-foreground hover:border-foreground/25 hover:bg-surface-muted',
        soft: 'bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground',
        ghost: 'text-foreground hover:bg-surface-muted',
        onDark: 'bg-on-brand text-brand-deep shadow-lift hover:bg-on-brand/90',
        onDarkOutline: 'border border-on-brand/40 text-on-brand backdrop-blur hover:bg-on-brand/15',
      },
      size: {
        sm: 'h-9 rounded-control px-3.5 text-[13px]',
        md: 'h-11 rounded-control px-5 text-sm',
        lg: 'h-13 rounded-control px-7 text-[15px]',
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
