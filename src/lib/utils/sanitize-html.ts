import DOMPurify from 'dompurify';

/**
 * `DetailDescription` may contain HTML from the admin editor (guide 3.6):
 * render it only through this. Browser only (DOMPurify needs the DOM).
 */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'input', 'button', 'iframe'],
    FORBID_ATTR: ['style'],
  });
}
