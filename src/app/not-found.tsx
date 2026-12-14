'use client';

import { SearchX } from 'lucide-react';
import { routes } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { ButtonLink } from '@/components/ui/button';
import { StateMessage } from '@/components/ui/state-message';

export default function NotFound() {
  const t = useT();
  return (
    <StateMessage
      className="container-page min-h-[60dvh] justify-center"
      icon={<SearchX />}
      title={t('errors.pageNotFoundTitle')}
      text={t('errors.pageNotFoundText')}
      action={<ButtonLink href={routes.home()}>{t('common.backHome')}</ButtonLink>}
    />
  );
}
