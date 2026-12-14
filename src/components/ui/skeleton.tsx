import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils/cn';

/** Placeholder block with a soft light sweep (`sf-bone` in globals.css). */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return <div aria-hidden className={cn('sf-bone rounded-control bg-surface-muted', className)} {...props} />;
}
