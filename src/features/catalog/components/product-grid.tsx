import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import { Skeleton } from '@/components/ui/skeleton';

/** Responsive grid for product lists: 2 / 3 / 4 / 5 columns. */
export function ProductGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5', className)}>
      {children}
    </div>
  );
}

/** Same shape and height as ProductCard, so nothing jumps when the products arrive. */
export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden card-surface">
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="flex flex-col gap-3 p-3 sm:p-3.5">
        <div className="flex h-10 flex-col justify-center gap-2">
          <Skeleton className="h-3 w-11/12" />
          <Skeleton className="h-3 w-3/5" />
        </div>
        <div className="flex h-9 items-center justify-between">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-9 w-18" />
        </div>
      </div>
    </div>
  );
}
