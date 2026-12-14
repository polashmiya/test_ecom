'use client';

import { useState, type PointerEvent } from 'react';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { ApiImage } from '@/components/ui/api-image';

/**
 * Gallery (S7): images in admin order, first = main. Hover (mouse) or tap
 * (touch) to zoom; the zoom follows the pointer. Empty list → placeholder.
 */
export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const t = useT();
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const current = images[active] ?? null;

  const track = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  return (
    <div className="flex flex-col gap-3 lg:sticky lg:top-[calc(var(--spacing-header)+1rem)]">
      <div
        className={cn(
          'relative aspect-square overflow-hidden rounded-card border border-border bg-surface',
          current && (zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'),
        )}
        onPointerEnter={(e) => current && e.pointerType === 'mouse' && setZoomed(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setZoomed(false)}
        onPointerMove={(e) => zoomed && track(e)}
        onClick={(e) => {
          if (!current) return;
          track(e as unknown as PointerEvent<HTMLDivElement>);
          setZoomed((z) => !z);
        }}
      >
        <ApiImage
          key={current ?? 'none'}
          path={current}
          alt={t('product.imageOf', { number: active + 1, name })}
          loading="eager"
          className="size-full transition-transform duration-200 ease-out"
          style={{ transform: zoomed ? 'scale(2.2)' : undefined, transformOrigin: origin }}
          draggable={false}
        />
      </div>
      {current && <p className="text-xs text-muted-foreground">{t('product.zoomHint')}</p>}

      {images.length > 1 && (
        <ul className="scrollbar-none flex gap-2 overflow-x-auto">
          {images.map((image, i) => (
            <li key={image} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={t('product.imageOf', { number: i + 1, name })}
                aria-current={i === active}
                className={cn(
                  'block size-16 overflow-hidden rounded-control border-2 bg-surface transition-colors sm:size-20',
                  i === active ? 'border-primary' : 'border-transparent hover:border-border',
                )}
              >
                <ApiImage path={image} alt="" className="size-full" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
