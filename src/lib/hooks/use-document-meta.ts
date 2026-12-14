'use client';

import { useEffect } from 'react';

/** Sets document.title and <meta name="description"> for client-rendered pages. */
export function useDocumentMeta(title: string | null | undefined, description?: string | null) {
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);

  useEffect(() => {
    if (!description) return;
    let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.name = 'description';
      document.head.appendChild(tag);
    }
    tag.content = description;
  }, [description]);
}
