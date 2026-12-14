import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import { Skeleton } from '@/components/ui/skeleton';

/** Responsive grid for product lists: 2 / 3 / 4 / 5 columns. */
export function ProductGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 2xl:grid-cols-5', className)}>
      {children}
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col card-surface p-2">
      <Skeleton className="aspect-square w-full rounded-inner" />
      <div className="flex flex-col gap-2 px-1.5 pt-3 pb-1.5">
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-2/3" />
        <div className="mt-2 flex items-end justify-between">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="size-10 rounded-pill" />
        </div>
      </div>
    </div>
  );
}
