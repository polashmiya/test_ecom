'use client';

import { ExternalLink, Megaphone } from 'lucide-react';
import { useState } from 'react';
import { useT } from '@/i18n/i18n-provider';
import { Button, buttonVariants } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { Popup } from '@/features/site/types';
import { markPopupShown, shouldShowPopup } from '../popup-frequency';

/**
 * Pop-up banner (S8). Mount it with `key={popup.BannerID + '-' + popup.VersionNo}`
 * so a new version is checked again.
 */
export function PopupBanner({ popup }: { popup: Popup }) {
  const t = useT();
  const [open, setOpen] = useState(() => shouldShowPopup(popup));

  const close = () => {
    markPopupShown(popup);
    setOpen(false);
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      title={
        <span className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-pill bg-accent text-accent-foreground shadow-glow-accent">
            <Megaphone className="size-4" />
          </span>
          {popup.Title}
        </span>
      }
      description={popup.Message ? <p className="mt-2 text-[15px] text-foreground/85">{popup.Message}</p> : undefined}
      footer={
        <>
          <Button variant="outline" shape="pill" onClick={close}>
            {t('common.close')}
          </Button>
          {popup.LinkUrl && (
            <a
              href={popup.LinkUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={close}
              className={buttonVariants({ shape: 'pill' })}
            >
              {t('popup.open')}
              <ExternalLink />
            </a>
          )}
        </>
      }
    />
  );
}

export function popupKey(popup: Popup): string {
  return `${popup.BannerID}-${popup.VersionNo}`;
}
