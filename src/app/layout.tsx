import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AppSplash } from '@/components/layout/app-splash';
import { defaultLocale } from '@/i18n/config';
import { AppProviders } from '@/providers/app-providers';
import { buildThemeCss } from '@/theme/build-theme-css';
import { bengaliFont, bodyFont, displayFont } from '@/theme/fonts';
import { defaultThemeId } from '@/theme/presets';
import { buildThemeScript } from '@/theme/theme-script';
import './globals.css';

/**
 * No title / description here on purpose: they come from the API (site name,
 * category, product meta) and are set by each page with useDocumentMeta.
 * A static Next.js title would overwrite them on every client navigation.
 */
export const metadata: Metadata = {};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang={defaultLocale}
      data-theme={defaultThemeId}
      data-mode="light"
      className={`${bodyFont.variable} ${displayFont.variable} ${bengaliFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <style id="theme-tokens" dangerouslySetInnerHTML={{ __html: buildThemeCss() }} />
        <script dangerouslySetInnerHTML={{ __html: buildThemeScript() }} />
      </head>
      <body>
        <AppProviders>
          {/* The store is resolved from the browser's domain, so the app renders in the browser.
              The loader sits outside the Suspense boundary so it is never re-mounted. */}
          <AppSplash />
          <Suspense fallback={null}>
            <AppShell>{children}</AppShell>
          </Suspense>
        </AppProviders>
      </body>
    </html>
  );
}
