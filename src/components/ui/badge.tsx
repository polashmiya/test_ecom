import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils/cn';

export const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-[0.3rem] leading-none font-semibold tracking-wide whitespace-nowrap [&_svg]:size-3',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground shadow-sm',
        soft: 'bg-primary-soft text-primary',
        accent: 'bg-accent text-accent-foreground shadow-sm',
        success: 'bg-success-soft text-success',
        danger: 'bg-danger-soft text-danger',
        outline: 'border border-border bg-surface text-muted-foreground',
        glass: 'bg-surface/85 text-foreground shadow-sm ring-1 ring-border/60 backdrop-blur',
      },
      size: {
        sm: 'px-2 py-1 text-[10.5px]',
        md: 'px-3 py-1.5 text-xs',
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
