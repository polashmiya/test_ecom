import { brandConfig } from '@/config/brand';
import { storeConfig, type StartupLoader } from '@/config/store';
import { cn } from '@/lib/utils/cn';

/**
 * Start-up loader, shown until the site is resolved from the domain.
 *
 * Rendered once by the root layout, outside React's Suspense swaps, so it is
 * never re-mounted (a re-mounted loader restarts its animation and "jumps").
 * The site provider calls `markAppReady()`; CSS in globals.css then fades it out.
 * Pick the design in src/config/store.ts (`startupLoader`); preview all of them
 * at /dev/loaders while running `npm run dev`.
 *
 * Every animation is transform / opacity only (GPU), the logo never scales.
 */
export function AppSplash({
  variant = storeConfig.startupLoader,
  embedded,
  ready,
}: {
  variant?: StartupLoader;
  /** Preview mode: fill the parent box instead of the viewport. */
  embedded?: boolean;
  /** Preview mode: fade out like the real app does when ready. */
  ready?: boolean;
}) {
  return (
    <div
      id={embedded ? undefined : 'app-splash'}
      role="status"
      aria-label="Loading"
      data-ready={ready ? '' : undefined}
      className={cn('sf-splash bg-background', embedded ? 'absolute inset-0 overflow-hidden' : 'fixed inset-0 z-[100]')}
    >
      {variant === 'skeleton' && <SkeletonLoader />}
      {variant === 'logo' && <LogoLoader />}
      {variant === 'spinner' && <SpinnerLoader />}
      {variant === 'topbar' && <TopBarLoader />}
    </div>
  );
}

/** Hides the start-up loader (idempotent). */
export function markAppReady() {
  document.documentElement.setAttribute('data-app-ready', '');
}

function Logo({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={brandConfig.logoSrc}
      alt=""
      width={89}
      height={80}
      fetchPriority="high"
      className={cn('block h-20 w-[89px]', className)}
    />
  );
}

/** A soft light sweep over a placeholder block. */
function Bone({ className }: { className?: string }) {
  return <div className={cn('sf-bone rounded-control bg-surface-muted', className)} />;
}

/** Page-shaped placeholder: header band, nav, sidebar, banner, product cards. Nothing flashes. */
function SkeletonLoader() {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border/70 bg-surface">
        <div className="container-page flex h-header items-center gap-4">
          <div className="grid size-12 place-items-center rounded-control bg-media shadow-card ring-1 ring-border/70">
            <Logo className="h-9 w-[40px]" />
          </div>
          <Bone className="hidden h-5 w-32 sm:block" />
          <Bone className="hidden h-12 w-56 rounded-pill lg:block" />
          <Bone className="mx-auto hidden h-12 max-w-2xl flex-1 rounded-pill md:block" />
        </div>
      </div>
      <div className="border-b border-border/70 bg-surface">
        <div className="container-page flex h-14 items-center gap-3">
          <Bone className="h-10 w-44 rounded-pill" />
          <Bone className="h-9 w-24 rounded-pill" />
          <Bone className="h-9 w-24 rounded-pill" />
        </div>
      </div>
      <div className="container-page grid flex-1 items-start gap-8 py-8 lg:grid-cols-[16.5rem_minmax(0,1fr)]">
        <div className="hidden flex-col gap-4 card-surface p-4 lg:flex">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Bone className="size-9 rounded-pill" />
              <Bone className="h-4 flex-1" />
            </div>
          ))}
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          <Bone className="h-64 rounded-hero sm:h-72 lg:h-80" />
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-5">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="flex flex-col gap-2 card-surface p-2">
                <Bone className="aspect-square w-full rounded-inner" />
                <Bone className="mx-1.5 h-4 w-4/5" />
                <Bone className="mx-1.5 h-4 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Still logo + thin sliding bar, fades in only if loading takes > 400 ms. */
function LogoLoader() {
  return (
    <div className="sf-splash-delayed grid h-full place-items-center">
      <div className="flex flex-col items-center gap-6">
        <Logo />
        <div className="h-1 w-32 overflow-hidden rounded-pill bg-surface-muted">
          <div className="sf-slide h-full w-1/4 rounded-pill bg-primary" />
        </div>
      </div>
    </div>
  );
}

/** Still logo inside a slowly turning ring. */
function SpinnerLoader() {
  return (
    <div className="sf-splash-delayed grid h-full place-items-center">
      <div className="relative grid size-36 place-items-center">
        <span className="absolute inset-0 rounded-pill border-[3px] border-surface-muted" />
        <span className="sf-spin absolute inset-0 rounded-pill border-[3px] border-transparent border-t-primary border-r-primary/40" />
        <Logo className="h-16 w-[71px]" />
      </div>
    </div>
  );
}

/** Minimal: an empty page with a slim progress line along the top edge. */
function TopBarLoader() {
  return (
    <div className="h-full">
      <div className="h-[3px] w-full overflow-hidden bg-primary/15">
        <div className="sf-slide h-full w-1/4 bg-[linear-gradient(90deg,var(--sf-primary),var(--sf-accent))]" />
      </div>
    </div>
  );
}
