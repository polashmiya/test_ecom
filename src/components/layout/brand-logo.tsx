'use client';

import Link from 'next/link';
import { brandConfig } from '@/config/brand';
import { routes } from '@/config/routes';
import { cn } from '@/lib/utils/cn';
import { useSite } from '@/features/site/site-provider';

/** Logo + site name (`AccountName`), links to the group home. */
export function BrandLogo({ className }: { className?: string }) {
  const site = useSite();
  return (
    <Link href={routes.home()} className={cn('group flex min-w-0 shrink-0 items-center gap-2.5', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={brandConfig.logoSrc}
        alt=""
        className="h-11 w-auto shrink-0 drop-shadow-sm transition-transform duration-300 group-hover:scale-105 lg:h-12"
      />
      <span className="hidden truncate font-display text-base leading-tight font-semibold tracking-tight sm:block lg:text-lg">
        {site.AccountName}
      </span>
    </Link>
  );
}
