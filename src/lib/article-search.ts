import type { BlogPostMeta } from '@/types/content';
import { isArchived } from './articles';
import { matchFields, searchTerms } from './text-search';

/** Plain text of each article by slug, written at build time (scripts/lib/article-text.mjs). */
export type ArticleTexts = Record<string, string>;

export interface ArticleHit { post: BlogPostMeta; score: number; snippet: string | null }

/** Every word must appear somewhere in the article; titles count most, and newer articles come before the archive. */
export function searchArticles(posts: BlogPostMeta[], texts: ArticleTexts, query: string): ArticleHit[] {
  const terms = searchTerms(query);
  const found: ArticleHit[] = [];
  for (const post of posts) {
    if (post.draft) continue;
    const match = matchFields({
      title: post.title,
      tags: post.tags.join(' '),
      about: `${post.question ?? ''} ${post.shortAnswer ?? ''} ${post.excerpt}`,
      text: Object.hasOwn(texts, post.slug) ? texts[post.slug] : '',
    }, terms);
    if (match) found.push({ post, score: match.score + (isArchived(post) ? 0 : 5), snippet: match.snippet });
  }
  return found.sort((a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date));
}
