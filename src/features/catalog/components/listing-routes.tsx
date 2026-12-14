'use client';

import { notFound, useParams } from 'next/navigation';
import { useMemo } from 'react';
import { parseId } from '@/lib/utils/parse-id';
import type { ListingSource } from '../listing';
import { ProductListing } from './product-listing';

/** Route adapters: URL params → ListingSource. A malformed id is a 404. */

export function AllProductsRoute() {
  const source = useMemo<ListingSource>(() => ({ kind: 'all' }), []);
  return <ProductListing source={source} />;
}

export function CategoryRoute() {
  const params = useParams<{ categoryId: string; subCategoryId?: string }>();
  const categoryId = parseId(params.categoryId);
  const subCategoryId = params.subCategoryId === undefined ? undefined : parseId(params.subCategoryId);
  const source = useMemo<ListingSource | null>(
    () => (categoryId && subCategoryId !== null ? { kind: 'category', categoryId, subCategoryId } : null),
    [categoryId, subCategoryId],
  );
  if (!source) notFound();
  return <ProductListing source={source} />;
}

export function SectionRoute() {
  const params = useParams<{ sectionId: string }>();
  const homeSectionId = parseId(params.sectionId);
  const source = useMemo<ListingSource | null>(
    () => (homeSectionId ? { kind: 'section', homeSectionId } : null),
    [homeSectionId],
  );
  if (!source) notFound();
  return <ProductListing source={source} />;
}
