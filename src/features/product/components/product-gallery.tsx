'use client';

import { ZoomIn } from 'lucide-react';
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
    <div className="flex flex-col gap-3 lg:sticky lg:top-[calc(var(--spacing-header-full)+1.25rem)]">
      <div
        className={cn(
          'relative aspect-square max-h-[38rem] w-full overflow-hidden rounded-hero bg-media ring-1 ring-border/70',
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
          className="size-full object-contain p-8 transition-transform duration-500 ease-smooth"
          style={{ transform: zoomed ? 'scale(2.2)' : undefined, transformOrigin: origin }}
          draggable={false}
        />
        {current && !zoomed && (
          <span className="pointer-events-none absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-control bg-surface/85 px-3 py-1.5 text-[11px] font-semibold text-muted-foreground shadow-sm ring-1 ring-border/60 backdrop-blur">
            <ZoomIn className="size-3.5" />
            {t('product.zoomHint')}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <ul className="scrollbar-none flex gap-2.5 overflow-x-auto p-0.5">
          {images.map((image, i) => (
            <li key={image} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={t('product.imageOf', { number: i + 1, name })}
                aria-current={i === active}
                className={cn(
                  'block size-16 overflow-hidden rounded-control bg-media ring-1 transition-[box-shadow,opacity] duration-300 sm:size-18',
                  i === active ? 'ring-[1.5px] ring-foreground' : 'opacity-60 ring-border hover:opacity-100',
                )}
              >
                <ApiImage path={image} alt="" className="size-full object-contain p-1.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
