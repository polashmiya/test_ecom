'use client';

import { ChevronLeft, ChevronRight, ExternalLink, Sparkles } from 'lucide-react';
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
  'bg-[radial-gradient(120%_120%_at_100%_0%,var(--sf-primary)_0%,var(--sf-brand-deep)_62%)]',
  'bg-[radial-gradient(110%_130%_at_0%_100%,var(--sf-primary)_0%,var(--sf-brand-deep)_60%)]',
  'bg-[linear-gradient(135deg,var(--sf-brand-deep)_10%,var(--sf-primary)_120%)]',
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
      <div className="grid overflow-hidden rounded-hero shadow-card-hover">
        {banners.map((banner, i) => (
          <div
            key={banner.BannerID}
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${count}`}
            aria-hidden={i !== current}
            inert={i !== current}
            className={cn(
              'flex transition-[opacity,transform] duration-700 ease-out [grid-area:1/1] [&>*]:flex-1',
              i === current ? 'opacity-100' : 'pointer-events-none scale-[1.015] opacity-0',
            )}
          >
            <Frame size={size} className={slideBackgrounds[i % slideBackgrounds.length]}>
              <Slide banner={banner} />
            </Frame>
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="absolute inset-x-6 bottom-5 flex items-center gap-3 sm:inset-x-10 sm:bottom-6">
          <span className="font-display text-sm text-on-brand/90 tabular-nums" aria-hidden>
            {String(current + 1).padStart(2, '0')}
            <span className="text-on-brand/45"> / {String(count).padStart(2, '0')}</span>
          </span>
          <div className="flex gap-1.5">
            {banners.map((banner, i) => (
              <button
                key={banner.BannerID}
                type="button"
                onClick={() => go(i)}
                aria-label={t('banner.goToSlide', { number: i + 1 })}
                aria-current={i === current}
                className={cn(
                  'h-1.5 rounded-pill transition-all duration-500',
                  i === current ? 'w-8 bg-accent' : 'w-3 bg-on-brand/35 hover:bg-on-brand/60',
                )}
              />
            ))}
          </div>
          <div className="ml-auto hidden gap-2 sm:flex">
            <button
              type="button"
              onClick={() => go(current - 1)}
              aria-label={t('banner.previous')}
              className="grid size-10 place-items-center rounded-pill border border-on-brand/25 bg-on-brand/10 text-on-brand backdrop-blur transition hover:bg-on-brand hover:text-brand-deep"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(current + 1)}
              aria-label={t('banner.next')}
              className="grid size-10 place-items-center rounded-pill border border-on-brand/25 bg-on-brand/10 text-on-brand backdrop-blur transition hover:bg-on-brand hover:text-brand-deep"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function Frame({ className, size, children }: { className?: string; size: 'default' | 'large'; children: ReactNode }) {
  return (
    <div className={cn('relative isolate flex flex-col overflow-hidden rounded-hero text-on-brand', className)}>
      {/* decorative layers: dot texture, light glows, concentric rings */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-dots [mask-image:linear-gradient(100deg,transparent_30%,black)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -right-20 -z-10 size-96 rounded-full bg-on-brand/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-36 left-1/5 -z-10 size-80 rounded-full bg-accent/30 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 -right-24 -z-10 hidden size-[28rem] -translate-y-1/2 rounded-full border border-on-brand/10 lg:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 -right-8 -z-10 hidden size-[20rem] -translate-y-1/2 rounded-full border border-on-brand/10 lg:block"
      />
      <div
        className={cn(
          'flex min-h-64 flex-1 flex-col gap-6 p-7 pb-16 sm:min-h-72 sm:flex-row sm:items-center sm:p-10 sm:pb-20 lg:px-14',
          size === 'large' ? 'lg:min-h-[26rem]' : 'lg:min-h-80',
        )}
      >
        {children}
      </div>
    </div>
  );
}

function SlideText({ title, message, children }: { title: string; message?: string | null; children?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 animate-rise flex-col items-start gap-4">
      <h2 className="max-w-2xl font-display text-3xl leading-[1.08] font-semibold tracking-tight [text-wrap:balance] sm:text-4xl lg:text-[3.25rem]">
        {title}
      </h2>
      {message && <p className="max-w-xl text-sm leading-relaxed text-on-brand/80 sm:text-base">{message}</p>}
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
          <span className="order-first inline-flex items-center gap-1.5 rounded-pill border border-accent/40 bg-accent/15 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-accent uppercase backdrop-blur">
            <Sparkles className="size-3.5" />
            {banner.OfferText}
          </span>
        )}
        {banner.LinkUrl && (
          <a
            href={banner.LinkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: 'onDark', shape: 'pill', size: 'lg' }), 'mt-2')}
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
