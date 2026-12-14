'use client';

import { useEffect, useState } from 'react';
import { AppSplash } from '@/components/layout/app-splash';
import { startupLoaders, storeConfig, type StartupLoader } from '@/config/store';
import { cn } from '@/lib/utils/cn';

const descriptions: Record<StartupLoader, string> = {
  skeleton:
    'Page-shaped placeholder (header, sidebar, banner, cards) with a soft sweep. Nothing flashes: the real page replaces it in place.',
  logo: 'Still logo with a thin sliding bar. Appears only if loading takes longer than 400 ms.',
  spinner: 'Still logo inside a slowly turning ring. Appears only after 400 ms.',
  topbar: 'Minimal: empty page with a slim progress line on the top edge.',
};

/** Each card loops: loading 2.6 s → fade out → sample page 1.6 s. */
export function LoaderPreview() {
  const [ready, setReady] = useState(false);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        if (ready) setCycle((c) => c + 1);
        setReady((r) => !r);
      },
      ready ? 1600 : 2600,
    );
    return () => window.clearTimeout(timer);
  }, [ready]);

  return (
    <main className="container-page py-8">
      <h1 className="text-2xl font-extrabold tracking-tight">Start-up loader designs</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Current: <b className="text-primary">{storeConfig.startupLoader}</b>. To change it, set{' '}
        <code className="rounded bg-surface-muted px-1.5 py-0.5">startupLoader</code> in src/config/store.ts.
      </p>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {startupLoaders.map((variant) => (
          <section key={variant} className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <h2 className="font-bold capitalize">{variant}</h2>
              {variant === storeConfig.startupLoader && (
                <span className="rounded-pill bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                  active
                </span>
              )}
            </div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-card border border-border shadow-card">
              <div className="absolute inset-0 [height:200%] [width:200%] origin-top-left scale-50">
                <SamplePage />
                {/* key restarts the loader each cycle, like a fresh page load */}
                <AppSplash key={cycle} variant={variant} embedded ready={ready} />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{descriptions[variant]}</p>
          </section>
        ))}
      </div>
    </main>
  );
}

/** Rough shape of the real page, revealed when the loader fades out. */
function SamplePage() {
  return (
    <div className="flex h-full flex-col bg-background">
      <div className="h-header bg-primary" />
      <div className="h-12 border-b border-border bg-surface" />
      <div className="grid flex-1 grid-cols-[15.5rem_1fr] gap-6 p-6">
        <div className="rounded-card border border-border bg-surface" />
        <div className="flex flex-col gap-6">
          <div className="h-72 rounded-card bg-[linear-gradient(120deg,var(--sf-brand-deep),var(--sf-primary))]" />
          <div className="grid grid-cols-5 gap-4">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className={cn('aspect-[3/4] rounded-card border border-border bg-surface')} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
