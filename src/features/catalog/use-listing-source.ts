'use client';

import { notFound, useParams, usePathname } from 'next/navigation';
import { useMemo } from 'react';
import { parseId } from '@/lib/utils/parse-id';
import type { ListingSource } from './listing';

/** Which list the URL asks for, or null on the business unit home. A malformed id is a 404. */
export function useListingSource(): ListingSource | null {
  const pathname = usePathname();
  const params = useParams<{ categoryId?: string; subCategoryId?: string; sectionId?: string }>();
  const all = pathname.endsWith('/products');
  const source = useMemo<ListingSource | null | 'invalid'>(() => {
    if (params.categoryId !== undefined) {
      const categoryId = parseId(params.categoryId);
      const subCategoryId = params.subCategoryId === undefined ? undefined : parseId(params.subCategoryId);
      return categoryId && subCategoryId !== null ? { kind: 'category', categoryId, subCategoryId } : 'invalid';
    }
    if (params.sectionId !== undefined) {
      const homeSectionId = parseId(params.sectionId);
      return homeSectionId ? { kind: 'section', homeSectionId } : 'invalid';
    }
    return all ? { kind: 'all' } : null;
  }, [params.categoryId, params.subCategoryId, params.sectionId, all]);
  if (source === 'invalid') notFound();
  return source;
}
