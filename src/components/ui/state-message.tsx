import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface StateMessageProps {
  icon?: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  action?: ReactNode;
  className?: string;
  tone?: 'neutral' | 'danger';
}

/** Centered message for empty, not-found and error states. */
export function StateMessage({ icon, title, text, action, className, tone = 'neutral' }: StateMessageProps) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('flex animate-rise flex-col items-center gap-2 px-4 py-14 text-center', className)}
    >
      {icon && (
        <div className="relative mb-4">
          {/* soft halo */}
          <span
            aria-hidden
            className={cn(
              'absolute -inset-3 rounded-pill opacity-60 blur-md',
              tone === 'danger' ? 'bg-danger-soft' : 'bg-primary-soft',
            )}
          />
          <div
            className={cn(
              'relative grid size-16 place-items-center rounded-pill ring-8 [&_svg]:size-7',
              tone === 'danger'
                ? 'bg-danger-soft text-danger ring-danger-soft/50'
                : 'bg-primary-soft text-primary ring-primary-soft/50',
            )}
          >
            {icon}
          </div>
        </div>
      )}
      <h2 className="font-display text-2xl font-semibold tracking-tight">{title}</h2>
      {text && <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{text}</p>}
      {action && <div className="mt-4 flex flex-wrap justify-center gap-2.5">{action}</div>}
    </div>
  );
}
