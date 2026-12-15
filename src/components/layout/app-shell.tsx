'use client';

import { usePathname } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { markAppReady } from './app-splash';
import { ToastHost } from '@/components/ui/toast';
import { BranchDialogHost } from '@/features/branch/components/branch-dialog-host';
import { CartPanelHost } from '@/features/cart/components/cart-panel';
import { FloatingCart } from '@/features/cart/components/floating-cart';
import { SiteProvider } from '@/features/site/site-provider';
import { MobileTabBar } from './mobile-tab-bar';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

/** Everything that needs the resolved site: header, page, footer, phone tab bar and the app-wide branch picker and cart. */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // Development tools (/dev/...) do not need a store: no site look-up, no loader.
  if (pathname.startsWith('/dev/')) return <DevTools>{children}</DevTools>;

  return (
    <SiteProvider>
      <div className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <MobileTabBar />
      </div>
      <FloatingCart />
      <BranchDialogHost />
      <CartPanelHost />
      <ToastHost />
    </SiteProvider>
  );
}

function DevTools({ children }: { children: ReactNode }) {
  useEffect(() => markAppReady(), []);
  return <>{children}</>;
}
