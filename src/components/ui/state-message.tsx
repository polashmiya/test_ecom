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
      className={cn('flex flex-col items-center gap-2 px-4 py-12 text-center', className)}
    >
      {icon && (
        <div
          className={cn(
            'mb-2 grid size-14 place-items-center rounded-pill [&_svg]:size-6',
            tone === 'danger' ? 'bg-danger-soft text-danger' : 'bg-primary-soft text-primary',
          )}
        >
          {icon}
        </div>
      )}
      <h2 className="text-lg font-bold">{title}</h2>
      {text && <p className="max-w-md text-sm text-muted-foreground">{text}</p>}
      {action && <div className="mt-3 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}
