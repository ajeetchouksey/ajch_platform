import type { BlogPostMeta } from '@/types/content';
import { isArchived } from './articles';

/** Plain text of each article by slug, written at build time (scripts/lib/article-text.mjs). */
export type ArticleTexts = Record<string, string>;

export interface ArticleHit { post: BlogPostMeta; score: number; snippet: string | null }

const words = (s: string) => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Search words. A plural also finds the singular, because matching is by the start of a word. */
export function searchTerms(query: string): string[] {
  return [...new Set(words(query).map((w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w)))];
}

const hits = (text: string, term: string) => words(text).some((w) => w.startsWith(term));

/** Finds a term at the start of a word, so "rag" doesn't find "storage". */
export function termPattern(terms: string[]): RegExp | null {
  if (!terms.length) return null;
  const list = [...terms].sort((a, b) => b.length - a.length).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${list.join('|')})[\\p{L}\\p{N}]*`, 'giu');
}

function snippetFor(text: string, terms: string[]): string | null {
  const at = text.search(termPattern(terms)!);
  if (at < 0) return null;
  const from = at < 70 ? 0 : text.indexOf(' ', at - 70) + 1;
  const to = at + 130 >= text.length ? text.length : text.lastIndexOf(' ', at + 130);
  return `${from ? '… ' : ''}${text.slice(from, to)}${to < text.length ? ' …' : ''}`;
}

/** Every word must appear somewhere in the article; titles count most, and newer articles come before the archive. */
export function searchArticles(posts: BlogPostMeta[], texts: ArticleTexts, query: string): ArticleHit[] {
  const terms = searchTerms(query);
  if (!terms.length) return [];
  const found: ArticleHit[] = [];
  for (const post of posts) {
    if (post.draft) continue;
    const text = Object.hasOwn(texts, post.slug) ? texts[post.slug] : '';
    const about = `${post.question ?? ''} ${post.shortAnswer ?? ''} ${post.excerpt}`;
    let score = 0;
    let onlyInText = true;
    const all = terms.every((t) => {
      const s = (hits(post.title, t) ? 8 : 0) + (hits(post.tags.join(' '), t) ? 4 : 0) + (hits(about, t) ? 3 : 0);
      if (s) onlyInText = false;
      const total = s + (hits(text, t) ? 1 : 0);
      score += total;
      return total > 0;
    });
    if (!all) continue;
    if (!isArchived(post)) score += 5;
    found.push({ post, score, snippet: onlyInText ? snippetFor(text, terms) : null });
  }
  return found.sort((a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date));
}
