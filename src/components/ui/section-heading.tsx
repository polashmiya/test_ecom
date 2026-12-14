import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * Editorial section title: icon tile + display-font title, a hairline that
 * runs to the optional action on the right (e.g. "See all").
 */
export function SectionHeading({
  title,
  icon,
  action,
  className,
  as: Tag = 'h2',
}: {
  title: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
  as?: 'h1' | 'h2' | 'h3';
}) {
  return (
    <div className={cn('mb-5 flex items-center gap-4 sm:mb-6', className)}>
      <div className="flex min-w-0 items-center gap-3">
        {icon && (
          <span className="grid size-10 shrink-0 place-items-center rounded-control bg-primary-soft text-primary ring-1 ring-primary/10 [&_svg]:size-[1.125rem]">
            {icon}
          </span>
        )}
        <Tag className="truncate font-display text-xl leading-tight font-semibold tracking-tight text-foreground sm:text-[1.65rem]">
          {title}
        </Tag>
      </div>
      <span aria-hidden className="hidden h-px min-w-6 flex-1 bg-border sm:block" />
      {action && <div className="ml-auto shrink-0 sm:ml-0">{action}</div>}
    </div>
  );
}

/** "See all" style link used as a SectionHeading action. */
export function SectionLink({ children, className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        'group inline-flex items-center gap-2 text-[13px] font-semibold text-primary transition-colors',
        className,
      )}
      {...props}
    >
      {children}
      <span className="grid size-8 place-items-center rounded-pill bg-primary-soft transition-[background-color,color,transform] duration-200 group-hover:translate-x-0.5 group-hover:bg-primary group-hover:text-primary-foreground">
        <ArrowRight className="size-3.5" />
      </span>
    </Link>
  );
}
