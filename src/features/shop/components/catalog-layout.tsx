'use client';

import type { ReactNode } from 'react';
import { CategoryPanel, type PanelSelection } from '@/features/catalog/components/category-panel';
import type { CategoryList } from '@/features/catalog/types';

/** Shop pages with the "All Category" panel on the left (home and item list). */
export function CatalogLayout({
  categories,
  categoriesLoading,
  selection,
  children,
}: {
  categories: CategoryList | undefined;
  categoriesLoading?: boolean;
  selection: PanelSelection;
  children: ReactNode;
}) {
  return (
    <div className="container-page grid items-start gap-5 py-5 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-8 lg:py-8">
      <CategoryPanel data={categories} selection={selection} isLoading={categoriesLoading} />
      <div className="flex min-w-0 flex-col gap-12">{children}</div>
    </div>
  );
}
