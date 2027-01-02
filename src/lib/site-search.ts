import { ARCHIVE_BEFORE } from './articles';
import type { ArticleTexts } from './article-search';
import { matchFields, searchTerms } from './text-search';

export const KINDS = [
  { id: 'article', one: 'Article', many: 'Articles' },
  { id: 'usecase', one: 'Use case', many: 'Use cases' },
  { id: 'lab', one: 'Lab', many: 'Labs' },
  { id: 'exam', one: 'Exam', many: 'Exams' },
  { id: 'tool', one: 'Tool', many: 'Tools' },
  { id: 'page', one: 'Page', many: 'Pages' },
] as const;
export type SiteKind = (typeof KINDS)[number]['id'];

/** One thing to find, as scripts/lib/search-index.mjs writes it to dist/site-search.json. */
export interface SiteEntry {
  kind: SiteKind;
  href: string;
  title: string;
  /** Shown under the title. */
  about: string;
  tags?: string;
  text?: string;
  /** Articles only. */
  date?: string;
}

export interface SiteHit { entry: SiteEntry; score: number; snippet: string | null }

const CLOSEST = 8;

/**
 * Everything on the site that has all the words, best match first. When nothing has them all,
 * the few that have most of them. `texts` is the full text of the articles, once loaded.
 */
export function searchSite(entries: SiteEntry[], texts: ArticleTexts, query: string): { hits: SiteHit[]; exact: boolean } {
  const terms = searchTerms(query);
  const all = find(entries, texts, terms, terms.length);
  if (all.length || terms.length < 2) return { hits: all, exact: true };
  for (let needed = terms.length - 1; needed >= terms.length / 2; needed--) {
    const some = find(entries, texts, terms, needed);
    if (some.length) return { hits: some.slice(0, CLOSEST), exact: false };
  }
  return { hits: [], exact: true };
}

function find(entries: SiteEntry[], texts: ArticleTexts, terms: string[], needed: number): SiteHit[] {
  const found: SiteHit[] = [];
  for (const entry of entries) {
    const slug = entry.kind === 'article' ? entry.href.slice('/blog/'.length) : '';
    const match = matchFields({ ...entry, text: entry.text ?? (Object.hasOwn(texts, slug) ? texts[slug] : '') }, terms, needed);
    // The same head start over the archive as in the article search.
    if (match) found.push({ entry, score: match.score + (entry.date && entry.date < ARCHIVE_BEFORE ? 0 : 5), snippet: match.snippet });
  }
  return found.sort((a, b) => b.score - a.score || (b.entry.date ?? '').localeCompare(a.entry.date ?? ''));
}
