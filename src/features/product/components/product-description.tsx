'use client';

import { useMemo } from 'react';
import { sanitizeHtml } from '@/lib/utils/sanitize-html';

/** `DetailDescription` HTML, sanitised before it reaches the DOM (3.6). */
export function ProductDescription({ html }: { html: string }) {
  const clean = useMemo(() => sanitizeHtml(html), [html]);
  return <div className="rich-text text-[15px] text-foreground/85" dangerouslySetInnerHTML={{ __html: clean }} />;
}
