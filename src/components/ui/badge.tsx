import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils/cn';

export const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-pill leading-none font-semibold whitespace-nowrap [&_svg]:size-3',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground',
        soft: 'bg-primary-soft text-primary',
        accent: 'bg-accent text-accent-foreground',
        success: 'bg-success-soft text-success',
        danger: 'bg-danger-soft text-danger',
        outline: 'border border-border bg-surface text-muted-foreground',
      },
      size: {
        sm: 'px-2 py-1 text-[11px]',
        md: 'px-2.5 py-1.5 text-xs',
      },
    },
    defaultVariants: { variant: 'soft', size: 'sm' },
  },
);

export function Badge({
  className,
  variant,
  size,
  ...props
}: ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}
