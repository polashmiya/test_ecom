'use client';

import { CloudOff, RotateCw, ServerCrash, Timer } from 'lucide-react';
import { useT } from '@/i18n/i18n-provider';
import { isStoreApiError } from '@/lib/api/errors';
import { storeConfig } from '@/config/store';
import { Button } from './button';
import { StateMessage } from './state-message';

/**
 * Generic error state for a failed request (guide 0.2 rule 2, 3.8):
 * friendly text for 429, network and server errors, with a retry button.
 * "Not found" errors are handled by each page with its own message.
 */
export function QueryError({
  error,
  onRetry,
  className,
}: {
  error: unknown;
  onRetry?: () => void;
  className?: string;
}) {
  const t = useT();
  const apiError = isStoreApiError(error) ? error : null;

  const retry = onRetry && (
    <Button variant="outline" onClick={onRetry}>
      <RotateCw />
      {t('common.retry')}
    </Button>
  );

  if (apiError?.isRateLimited) {
    return (
      <StateMessage
        className={className}
        icon={<Timer />}
        title={t('errors.rateLimitedTitle')}
        text={t('errors.rateLimitedText', {
          seconds: apiError.retryAfterSeconds ?? storeConfig.rateLimitFallbackSeconds,
        })}
        action={retry}
      />
    );
  }

  if (apiError?.code === 'NETWORK') {
    return (
      <StateMessage
        className={className}
        icon={<CloudOff />}
        title={t('errors.networkTitle')}
        text={t('errors.networkText')}
        action={retry}
      />
    );
  }

  return (
    <StateMessage
      className={className}
      tone="danger"
      icon={<ServerCrash />}
      title={t('errors.genericTitle')}
      text={t('errors.genericText')}
      action={retry}
    />
  );
}
