'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';

const GLIDE_MS = 550;

/**
 * Glides to the top of the page instead of jumping there. Always the same short
 * time, however far down the page is, and it gives way to the customer's own scroll.
 */
function glideToTop() {
  const from = window.scrollY;
  if (from === 0) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, 0);
    return;
  }
  const started = performance.now();
  const stop = new AbortController();
  for (const type of ['wheel', 'touchstart', 'keydown']) {
    window.addEventListener(type, () => stop.abort(), { passive: true, signal: stop.signal });
  }
  const step = (now: number) => {
    if (stop.signal.aborted) return;
    const progress = Math.min(1, Math.max(0, (now - started) / GLIDE_MS));
    window.scrollTo(0, from * (1 - progress) ** 3);
    if (progress < 1) requestAnimationFrame(step);
    else stop.abort();
  };
  requestAnimationFrame(step);
}

/** Link between product lists: the page stays where it is and scrolls up smoothly while the products change. */
export function SmoothLink({ onClick, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      scroll={false}
      onClick={(event) => {
        onClick?.(event);
        // a new tab or window leaves this page alone
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        glideToTop();
      }}
      {...props}
    />
  );
}
