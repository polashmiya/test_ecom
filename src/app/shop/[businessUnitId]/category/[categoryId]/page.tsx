import { Suspense } from 'react';
import { CategoryRoute } from '@/features/catalog/components/listing-routes';

export default function CategoryPage() {
  return (
    <Suspense>
      <CategoryRoute />
    </Suspense>
  );
}
