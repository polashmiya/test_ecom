'use client';

import { ImageIcon } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
import { mediaUrl } from '@/lib/api/media';
import { cn } from '@/lib/utils/cn';

interface ApiImageProps extends Omit<ComponentProps<'img'>, 'src'> {
  /** Relative Store API image path (`ImageUrl`) or null. */
  path: string | null | undefined;
  alt: string;
  /** Classes for the placeholder shown when there is no image or it fails to load. */
  placeholderClassName?: string;
}

/**
 * Store API image with a placeholder for `null` and broken images.
 * A plain <img> on purpose: images load straight from the API host, which
 * caches them for 7 days and has its own rate limit per visitor (guide 3.7, 3.8).
 * Routing them through the Next.js image optimiser would make every visitor
 * share the server's IP.
 */
export function ApiImage({ path, alt, className, placeholderClassName, loading = 'lazy', ...props }: ApiImageProps) {
  const src = mediaUrl(path);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'grid place-items-center bg-surface-muted text-muted-foreground/50',
          className,
          placeholderClassName,
        )}
      >
        <ImageIcon className="size-1/4 max-h-12 min-h-5 max-w-12 min-w-5" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- see the comment above
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      // an image from the browser cache can finish before React listens for `load`
      ref={(img) => {
        if (img?.complete && img.naturalWidth > 0) setLoadedSrc(src);
      }}
      onLoad={() => setLoadedSrc(src)}
      onError={() => setFailedSrc(src)}
      className={cn('object-cover', className, loadedSrc === src ? 'animate-fade-in' : 'opacity-0')}
      {...props}
    />
  );
}
