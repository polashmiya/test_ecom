import { notFound } from 'next/navigation';
import { LoaderPreview } from './loader-preview';

/** Development only: compare the start-up loader designs (src/config/store.ts → startupLoader). */
export default function LoadersPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <LoaderPreview />;
}
