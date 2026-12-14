import { ShopGate } from '@/features/shop/components/shop-gate';

export default function ShopLayout({ children }: LayoutProps<'/shop/[businessUnitId]'>) {
  return <ShopGate>{children}</ShopGate>;
}
