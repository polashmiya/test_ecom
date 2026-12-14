'use client';

import { RotateCw, ServerCrash } from 'lucide-react';
import { useT } from '@/i18n/i18n-provider';
import { Button } from '@/components/ui/button';
import { StateMessage } from '@/components/ui/state-message';

/** Last-resort boundary for unexpected render errors. */
export default function Error({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const t = useT();
  return (
    <StateMessage
      className="container-page min-h-[60dvh] justify-center"
      tone="danger"
      icon={<ServerCrash />}
      title={t('errors.genericTitle')}
      text={t('errors.genericText')}
      action={
        <Button variant="outline" onClick={() => retry()}>
          <RotateCw />
          {t('common.retry')}
        </Button>
      }
    />
  );
}
