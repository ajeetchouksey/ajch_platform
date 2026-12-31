/**
 * Turns the public GA4 page counts (stats.pageViews.byPath) into "most visited"
 * lists. Only real pages with a known title are listed, never admin or sign-in pages.
 */

export interface VisitedPage {
  title: string;
  href: string;
  views: number;
}

/** Below this many views in total, the numbers say nothing useful, so nothing is shown. */
export const MIN_TOTAL_VIEWS = 500;

/**
 * Add up views per item under a section, so /skillup/ccaf, /skillup/ccaf/notes and
 * /skillup/ccaf/ count as one. `titles` decides what may be listed.
 */
export function mostVisited(byPath: Record<string, number>, section: string, titles: Map<string, string>, limit = 3): VisitedPage[] {
  const views = new Map<string, number>();
  for (const [path, n] of Object.entries(byPath)) {
    if (typeof n !== 'number' || !(n > 0)) continue;
    const [first, id] = path.split('/').filter(Boolean);
    if (first !== section || !id || !titles.has(id)) continue;
    views.set(id, (views.get(id) ?? 0) + n);
  }
  return [...views]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id, n]) => ({ title: titles.get(id)!, href: `/${section}/${id}`, views: n }));
}

/** "2026-05-01" as "May 2026", without the reader's time zone moving it to April. */
export function monthYear(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}
