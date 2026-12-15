import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils/cn';

const chipClass =
  'inline-flex h-9 items-center gap-1.5 rounded-control border px-4 text-[13px] font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow] duration-200';

function chipState(active?: boolean) {
  return active
    ? 'border-primary bg-primary text-primary-foreground shadow-glow'
    : 'border-border bg-surface text-foreground/80 hover:border-primary/40 hover:bg-primary-soft hover:text-primary';
}

/** Filter chip that navigates (sub-category chips, tags). */
export function ChipLink({ active, className, ...props }: ComponentProps<typeof Link> & { active?: boolean }) {
  return (
    <Link
      aria-current={active ? 'page' : undefined}
      className={cn(chipClass, chipState(active), className)}
      {...props}
    />
  );
}

/** Selectable chip button (size picker). */
export function ChipButton({
  active,
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & { active?: boolean }) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={cn(chipClass, 'min-w-12 justify-center', chipState(active), 'disabled:opacity-45', className)}
      {...props}
    />
  );
}
