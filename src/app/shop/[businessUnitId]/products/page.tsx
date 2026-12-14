import { Suspense } from 'react';
import { AllProductsRoute } from '@/features/catalog/components/listing-routes';

/** "All products", search (?search=) and tag (?tag=) results. */
export default function ProductsPage() {
  return (
    <Suspense>
      <AllProductsRoute />
    </Suspense>
  );
}
