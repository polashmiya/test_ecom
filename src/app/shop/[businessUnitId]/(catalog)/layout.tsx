import { Suspense, type ReactNode } from 'react';
import { CatalogShell } from '@/features/shop/components/catalog-shell';

/** Home and every product list share this layout, so the sidebar and the list stay on screen between them. */
export default function CatalogPagesLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <CatalogShell>{children}</CatalogShell>
    </Suspense>
  );
}
