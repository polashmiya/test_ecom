'use client';

import { notFound, useParams } from 'next/navigation';
import { parseId } from '@/lib/utils/parse-id';
import { ProductDetailView } from './product-detail-view';

export function ProductRoute() {
  const params = useParams<{ itemId: string }>();
  const itemId = parseId(params.itemId);
  if (!itemId) notFound();
  return <ProductDetailView key={itemId} itemId={itemId} />;
}
