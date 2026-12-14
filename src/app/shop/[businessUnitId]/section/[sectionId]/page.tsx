import { Suspense } from 'react';
import { SectionRoute } from '@/features/catalog/components/listing-routes';

/** "See all" of a home section row. */
export default function SectionPage() {
  return (
    <Suspense>
      <SectionRoute />
    </Suspense>
  );
}
