import { cn } from '@/lib/utils/cn';
import { ApiImage } from '@/components/ui/api-image';

const sizes = {
  sm: 'size-7 text-[11px]',
  md: 'size-9 text-xs',
} as const;

/** Category image, or its initials on a tinted circle when the API has no image. */
export function CategoryAvatar({
  name,
  imageUrl,
  size = 'md',
  className,
}: {
  name: string;
  imageUrl: string | null;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const classes = cn('shrink-0 overflow-hidden rounded-pill', sizes[size], className);
  if (imageUrl) return <ApiImage path={imageUrl} alt="" className={cn(classes, 'bg-surface-muted')} />;
  return (
    <span aria-hidden className={cn(classes, 'grid place-items-center bg-primary-soft font-bold text-primary')}>
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
