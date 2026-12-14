import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * Section title: icon badge + title + short gradient underline, centered on
 * wider screens, with an optional action (e.g. "See all") on the right.
 */
export function SectionHeading({
  title,
  icon,
  action,
  className,
  align = 'center',
  as: Tag = 'h2',
}: {
  title: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
  align?: 'center' | 'start';
  as?: 'h1' | 'h2' | 'h3';
}) {
  const heading = (
    <div className={cn('flex min-w-0 flex-col', align === 'center' ? 'sm:items-center' : 'items-start')}>
      <div className="flex min-w-0 items-center gap-2.5">
        {icon && (
          <span className="grid size-9 shrink-0 place-items-center rounded-pill bg-primary-soft text-primary [&_svg]:size-[1.125rem]">
            {icon}
          </span>
        )}
        <Tag className="truncate text-lg font-extrabold tracking-tight text-foreground sm:text-[1.375rem]">{title}</Tag>
      </div>
      <span
        aria-hidden
        className="mt-2 h-1 w-14 rounded-pill bg-[linear-gradient(90deg,var(--sf-primary),var(--sf-accent))]"
      />
    </div>
  );

  if (align === 'start') {
    return (
      <div className={cn('mb-5 flex items-end justify-between gap-3', className)}>
        {heading}
        {action}
      </div>
    );
  }

  return (
    <div className={cn('mb-5 flex items-end justify-between gap-3 sm:grid sm:grid-cols-[1fr_auto_1fr]', className)}>
      <span className="hidden sm:block" />
      {heading}
      <div className="flex justify-end">{action}</div>
    </div>
  );
}
