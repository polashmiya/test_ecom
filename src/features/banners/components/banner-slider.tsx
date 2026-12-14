'use client';

import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { storeConfig } from '@/config/store';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { buttonVariants } from '@/components/ui/button';
import type { Banner } from '@/features/site/types';
import { BannerProductCard } from './banner-product-card';

/**
 * Banner backgrounds, all taken from the active theme (banners have no image
 * or colour in the API). Slides cycle through them.
 */
const slideBackgrounds = [
  'bg-[linear-gradient(120deg,var(--sf-brand-deep)_0%,var(--sf-primary)_100%)]',
  'bg-[linear-gradient(120deg,var(--sf-primary)_0%,var(--sf-brand-deep)_100%)]',
  'bg-[radial-gradient(120%_140%_at_100%_0%,var(--sf-primary)_0%,var(--sf-brand-deep)_65%)]',
];

interface BannerSliderProps {
  banners: Banner[];
  /** Shown as a single static slide when there are no banners. */
  fallback: { title: string; text: string };
  /** 'large' for the group home, where the slider is the main content. */
  size?: 'default' | 'large';
  className?: string;
}

/**
 * Banner slider (S3): title, message, "View ad" (LinkUrl, new tab), OfferText
 * badge, optional product card, dots, auto-advance, pause on hover / focus,
 * swipe on touch. Banners stay in API order (guide 0.2 rule 9).
 */
export function BannerSlider({ banners, fallback, size = 'default', className }: BannerSliderProps) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const count = banners.length;
  const current = count ? index % count : 0;

  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % count), storeConfig.bannerIntervalMs);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  if (count === 0) {
    return (
      <Frame size={size} className={cn(slideBackgrounds[0], className)}>
        <SlideText title={fallback.title} message={fallback.text} />
      </Frame>
    );
  }

  return (
    <section
      aria-roledescription="carousel"
      className={cn('group relative', className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(dx) > 40) go(current + (dx < 0 ? 1 : -1));
      }}
    >
      <div className="grid overflow-hidden rounded-card">
        {banners.map((banner, i) => (
          <div
            key={banner.BannerID}
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${count}`}
            aria-hidden={i !== current}
            inert={i !== current}
            className={cn(
              'flex transition-opacity duration-500 [grid-area:1/1] [&>*]:flex-1',
              i === current ? 'opacity-100' : 'pointer-events-none opacity-0',
            )}
          >
            <Frame size={size} className={slideBackgrounds[i % slideBackgrounds.length]}>
              <Slide banner={banner} />
            </Frame>
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(current - 1)}
            aria-label={t('banner.previous')}
            className="absolute top-1/2 left-3 hidden size-9 -translate-y-1/2 place-items-center rounded-pill bg-white/15 text-white opacity-0 backdrop-blur transition group-hover:opacity-100 hover:bg-white/30 focus-visible:opacity-100 sm:grid"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => go(current + 1)}
            aria-label={t('banner.next')}
            className="absolute top-1/2 right-3 hidden size-9 -translate-y-1/2 place-items-center rounded-pill bg-white/15 text-white opacity-0 backdrop-blur transition group-hover:opacity-100 hover:bg-white/30 focus-visible:opacity-100 sm:grid"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="absolute right-5 bottom-4 flex gap-1.5">
            {banners.map((banner, i) => (
              <button
                key={banner.BannerID}
                type="button"
                onClick={() => go(i)}
                aria-label={t('banner.goToSlide', { number: i + 1 })}
                aria-current={i === current}
                className={cn(
                  'h-2 rounded-pill transition-all',
                  i === current ? 'w-6 bg-white' : 'w-2 bg-white/45 hover:bg-white/70',
                )}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function Frame({ className, size, children }: { className?: string; size: 'default' | 'large'; children: ReactNode }) {
  return (
    <div className={cn('relative isolate flex flex-col overflow-hidden rounded-card text-white', className)}>
      {/* decorative light shapes */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-16 -z-10 size-72 rounded-full bg-white/10 blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-28 left-1/4 -z-10 size-72 rounded-full bg-accent/25 blur-3xl"
      />
      <div
        className={cn(
          'flex min-h-56 flex-1 flex-col gap-5 p-6 sm:min-h-64 sm:flex-row sm:items-center sm:p-9',
          size === 'large' ? 'lg:min-h-80' : 'lg:min-h-72',
        )}
      >
        {children}
      </div>
    </div>
  );
}

function SlideText({ title, message, children }: { title: string; message?: string | null; children?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
      <h2 className="text-2xl leading-tight font-extrabold tracking-tight [text-wrap:balance] sm:text-3xl lg:text-4xl">
        {title}
      </h2>
      {message && <p className="max-w-xl text-sm text-white/85 sm:text-base">{message}</p>}
      {children}
    </div>
  );
}

function Slide({ banner }: { banner: Banner }) {
  const t = useT();
  return (
    <>
      <SlideText title={banner.Title} message={banner.Message}>
        {banner.OfferText && (
          <span className="order-first rounded-pill bg-accent px-3 py-1 text-xs font-bold tracking-wide text-accent-foreground uppercase shadow-sm">
            {banner.OfferText}
          </span>
        )}
        {banner.LinkUrl && (
          <a
            href={banner.LinkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: 'onDark', shape: 'pill' }), 'mt-1')}
          >
            {t('banner.viewAd')}
            <ExternalLink />
          </a>
        )}
      </SlideText>
      {banner.Product && <BannerProductCard product={banner.Product} />}
    </>
  );
}
