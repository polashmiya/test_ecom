import { Suspense } from 'react';
import { CategoryRoute } from '@/features/catalog/components/listing-routes';

export default function SubCategoryPage() {
  return (
    <Suspense>
      <CategoryRoute />
    </Suspense>
  );
}
