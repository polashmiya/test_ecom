'use client';

import Link from 'next/link';
import { ChevronRight, Home, LayoutGrid, Phone, Search, ShoppingBag, Store } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { routes } from '@/config/routes';
import { useI18n } from '@/i18n/i18n-provider';
import { queryKeys, type ShopScope } from '@/lib/query/keys';
import { cn } from '@/lib/utils/cn';
import { Dialog } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useCartPanel } from '@/features/cart/cart-panel-store';
import { CartCountBadge } from '@/features/cart/components/cart-button';
import { useCartCount } from '@/features/cart/hooks';
import { fetchCategories } from '@/features/catalog/api';
import { CategoryAvatar } from '@/features/catalog/components/category-avatar';
import { useActiveShop } from '@/features/shop/use-active-shop';
import { mobileSearchInputId } from './site-header';

/**
 * Phone-only bottom navigation inside a shop: Home · Categories · Search · Cart · Call.
 * "Categories" opens a bottom sheet, "Search" focuses the header search box,
 * "Call" dials the branch (or the business unit's help line).
 */
export function MobileTabBar() {
  const { t } = useI18n();
  const pathname = usePathname();
  const { site, businessUnit, branch } = useActiveShop();
  const [sheetOpen, setSheetOpen] = useState(false);
  if (!businessUnit || !branch) return null;

  const buId = businessUnit.BusinessUnitID;
  const phone = branch.MobileNumber || businessUnit.MobileNumber;
  const onListing = pathname.includes('/category/') || pathname.endsWith('/products');

  const focusSearch = () => {
    const input = document.getElementById(mobileSearchInputId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    input?.focus({ preventScroll: true });
  };

  return (
    <>
      {/* keeps the footer clear of the fixed bar */}
      <div aria-hidden className="h-[calc(4.5rem+env(safe-area-inset-bottom))] md:hidden" />
      <nav
        aria-label={t('header.mobileNav')}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      >
        <div className={cn('grid h-16', phone ? 'grid-cols-5' : 'grid-cols-4')}>
          <TabLink href={routes.shop(buId)} active={pathname === routes.shop(buId)} icon={<Home />}>
            {t('header.home')}
          </TabLink>
          <TabButton active={onListing || sheetOpen} icon={<LayoutGrid />} onClick={() => setSheetOpen(true)}>
            {t('header.categories')}
          </TabButton>
          <TabButton icon={<Search />} onClick={focusSearch}>
            {t('header.search')}
          </TabButton>
          <CartTab accountId={site.AccountID} businessUnitId={buId} />
          {phone && (
            <a href={`tel:${phone}`} className={tabClass(false)}>
              <TabIcon active={false}>
                <Phone />
              </TabIcon>
              {t('header.call')}
            </a>
          )}
        </div>
      </nav>

      <CategorySheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        scope={{ accountId: site.AccountID, businessUnitId: buId, branchId: branch.BranchID }}
      />
    </>
  );
}

function CartTab({ accountId, businessUnitId }: { accountId: number; businessUnitId: number }) {
  const { t } = useI18n();
  const open = useCartPanel((state) => state.open);
  const count = useCartCount(accountId, businessUnitId);
  return (
    <TabButton
      icon={
        <span className="relative">
          <ShoppingBag />
          <CartCountBadge count={count} />
        </span>
      }
      onClick={open}
    >
      {t('cart.tab')}
    </TabButton>
  );
}

function tabClass(active: boolean) {
  return cn(
    'flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors',
    active ? 'text-primary' : 'text-muted-foreground',
  );
}

function TabIcon({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span
      className={cn(
        'grid h-7 w-14 place-items-center rounded-pill transition-colors [&_svg]:size-5',
        active && 'bg-primary-soft',
      )}
    >
      {children}
    </span>
  );
}

function TabLink({
  href,
  active,
  icon,
  children,
}: {
  href: string;
  active: boolean;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <Link href={href} aria-current={active ? 'page' : undefined} className={tabClass(active)}>
      <TabIcon active={active}>{icon}</TabIcon>
      {children}
    </Link>
  );
}

function TabButton({
  active = false,
  icon,
  onClick,
  children,
}: {
  active?: boolean;
  icon: ReactNode;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} className={tabClass(active)}>
      <TabIcon active={active}>{icon}</TabIcon>
      {children}
    </button>
  );
}

/** Bottom sheet with the category tree; a category's arrow opens its sub-categories. */
function CategorySheet({ open, onClose, scope }: { open: boolean; onClose: () => void; scope: ShopScope }) {
  const { t } = useI18n();
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const { data } = useQuery({
    queryKey: queryKeys.categories(scope),
    queryFn: ({ signal }) => fetchCategories(scope, signal),
    // reuses what the page already loaded; fetches only when opened
    enabled: open,
  });
  const buId = scope.businessUnitId;
  const rowClass = 'flex min-w-0 flex-1 items-center gap-3 py-2.5 text-[15px] font-medium';

  return (
    <Dialog open={open} onClose={onClose} variant="sheet" title={t('catalog.allCategory')}>
      {!data ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-11 rounded-control" />
          ))}
        </div>
      ) : (
        <ul className="-mx-2 flex flex-col">
          <li>
            <Link href={routes.products(buId)} onClick={onClose} className={cn(rowClass, 'rounded-control px-2')}>
              <span className="grid size-9 shrink-0 place-items-center rounded-control bg-accent/15 text-accent">
                <Store className="size-4" />
              </span>
              <span className="flex-1 truncate">{t('catalog.allProducts')}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{data.TotalProductCount}</span>
            </Link>
          </li>
          {data.Categories.map((category) => {
            const expanded = expandedId === category.CategoryID;
            const hasSubs = category.SubCategories.length > 0;
            return (
              <li key={category.CategoryID} className="border-t border-border/60">
                <div className="flex items-center px-2">
                  <Link href={routes.category(buId, category.CategoryID)} onClick={onClose} className={rowClass}>
                    <CategoryAvatar
                      name={category.CategoryName}
                      imageUrl={category.ImageUrl}
                      className="rounded-control"
                    />
                    <span className="flex-1 truncate">{category.CategoryName}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">{category.ProductCount}</span>
                  </Link>
                  {hasSubs && (
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : category.CategoryID)}
                      aria-expanded={expanded}
                      aria-label={t(expanded ? 'catalog.collapse' : 'catalog.expand', { name: category.CategoryName })}
                      className="ml-1 grid size-10 shrink-0 place-items-center rounded-pill text-muted-foreground hover:bg-surface-muted"
                    >
                      <ChevronRight className={cn('size-4 transition-transform', expanded && 'rotate-90')} />
                    </button>
                  )}
                </div>
                {expanded && (
                  <ul className="mb-2 ml-14 grid animate-fade-in grid-cols-2 gap-1.5 pr-2">
                    {category.SubCategories.map((sub) => (
                      <li key={sub.SubCategoryID}>
                        <Link
                          href={routes.category(buId, category.CategoryID, sub.SubCategoryID)}
                          onClick={onClose}
                          className="block truncate rounded-control bg-surface-muted px-3 py-2 text-[13px] font-medium"
                        >
                          {sub.SubCategoryName}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Dialog>
  );
}
