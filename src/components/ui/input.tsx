import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils/cn';

export const inputClass =
  'h-11 w-full rounded-control border border-border bg-surface-muted/50 px-3.5 text-sm text-foreground placeholder:text-muted-foreground/80 transition-[background-color,border-color,box-shadow] duration-200 hover:border-foreground/20 focus:border-primary focus:bg-surface focus:outline-none focus-visible:outline-none focus:ring-4 focus:ring-primary/12 disabled:opacity-50';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cn(inputClass, className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        inputClass,
        'cursor-pointer appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2216%22%20height%3D%2216%22%20fill%3D%22none%22%20stroke%3D%22%23888%22%20stroke-width%3D%222%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22/%3E%3C/svg%3E")] bg-size-[1rem] bg-position-[right_0.8rem_center] bg-no-repeat pr-10 font-medium',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
