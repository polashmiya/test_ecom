'use client';

import { mediaUrl } from '@/lib/api/media';
import { cn } from '@/lib/utils/cn';
import type { BusinessUnit } from '../types';
import { useSite } from '../site-provider';

/** What the admin's branding mode shows for a concern. Without a logo it is always the name. */
export function useConcernBranding(businessUnit: BusinessUnit) {
  const { BrandingModeID: mode } = useSite();
  const logo = mode === 2 ? null : mediaUrl(businessUnit.LogoUrl);
  return { logo, showName: mode !== 3 || !logo };
}

/** Logo and / or name of a concern on one line (header tabs, information page). */
export function ConcernBrand({ businessUnit, logoClassName }: { businessUnit: BusinessUnit; logoClassName?: string }) {
  const { logo, showName } = useConcernBranding(businessUnit);
  return (
    <>
      {logo && (
        // eslint-disable-next-line @next/next/no-img-element -- store images load straight from the API host
        <img
          src={logo}
          alt={showName ? '' : businessUnit.BusinessUnitName}
          className={cn('h-6 w-auto max-w-24 shrink-0 rounded-xs bg-media object-contain', logoClassName)}
        />
      )}
      {showName && <span className="truncate">{businessUnit.BusinessUnitName}</span>}
    </>
  );
}
