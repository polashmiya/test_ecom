import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * Section title in the display font, with an optional icon tile and an action
 * on the right (e.g. "See all").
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
    <div className={cn('mb-4 flex items-center gap-4', className)}>
      <div className="flex min-w-0 items-center gap-3">
        {icon && (
          <span className="grid size-10 shrink-0 place-items-center rounded-control bg-primary-soft text-primary ring-1 ring-primary/10 [&_svg]:size-[1.125rem]">
            {icon}
          </span>
        )}
        <Tag className="truncate font-display text-xl leading-tight font-semibold tracking-tight text-foreground sm:text-2xl">
          {title}
        </Tag>
      </div>
      {action && <div className="ml-auto shrink-0">{action}</div>}
    </div>
  );
}

/** "See all" style link used as a SectionHeading action. */
export function SectionLink({ children, className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        'group inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary transition-colors',
        className,
      )}
      {...props}
    >
      {children}
      <ArrowRight className="size-4 transition-transform duration-300 ease-smooth group-hover:translate-x-1" />
    </Link>
  );
}
