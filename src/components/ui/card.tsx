import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils/cn';

/** Surface container used for panels, product cards and boxes. */
export function Card({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('rounded-card border border-border bg-surface shadow-card', className)} {...props} />;
}
