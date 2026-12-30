/**
 * One address per page for search engines.
 *
 * index.html ships the home page's canonical URL, so any route that never
 * corrected it told search engines it was a copy of the home page.
 */
export const SITE_URL = 'https://aaryaai.dev';

/** Absolute URL for a route: no query, no hash, no trailing slash (except the root). */
export function canonicalFor(pathname: string): string {
  const path = pathname.replace(/\/+$/, '');
  return `${SITE_URL}${path || '/'}`;
}

/** Point the document's canonical link at the given route. */
export function setCanonical(pathname: string): void {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = canonicalFor(pathname);
}
