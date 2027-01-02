import type { BlogManifest, BlogPostMeta, BlogTopic } from '@/types/content';

/** Articles older than this are kept at the same address but listed on /blog/archive. */
export const ARCHIVE_BEFORE = '2021-01-01';

export const isArchived = (post: Pick<BlogPostMeta, 'date'>) => post.date < ARCHIVE_BEFORE;

const byNewest = (a: BlogPostMeta, b: BlogPostMeta) => b.date.localeCompare(a.date);

/** Published articles, newest first, split into the ones to lead with and the archive. */
export function splitArticles(posts: BlogPostMeta[]): { recent: BlogPostMeta[]; archive: BlogPostMeta[] } {
  const sorted = posts.filter((p) => !p.draft).sort(byNewest);
  return { recent: sorted.filter((p) => !isArchived(p)), archive: sorted.filter(isArchived) };
}

export interface ArticleGroup extends BlogTopic { posts: BlogPostMeta[] }

/**
 * Articles under the topics named in blog/index.json, in that order. An article
 * without a known topic still shows, in a last group, so nothing can go missing.
 */
export function groupByTopic(posts: BlogPostMeta[], topics: BlogTopic[] = []): ArticleGroup[] {
  const known = new Set(topics.map((t) => t.id));
  const rest = posts.filter((p) => !p.topic || !known.has(p.topic));
  return [
    ...topics.map((t) => ({ ...t, posts: posts.filter((p) => p.topic === t.id) })),
    { id: 'more', title: topics.length ? 'More articles' : 'Latest articles', intro: '', posts: rest },
  ].filter((g) => g.posts.length > 0);
}

export function groupByYear(posts: BlogPostMeta[]): { year: string; posts: BlogPostMeta[] }[] {
  const years = [...new Set(posts.map((p) => p.date.slice(0, 4)))];
  return years.map((year) => ({ year, posts: posts.filter((p) => p.date.startsWith(year)) }));
}

export interface NextStep { href: string; title: string; why?: string }

/** The one thing to open after this article: the hand-picked one, else the next in its topic, else the newest. */
export function nextStep(post: BlogPostMeta, manifest: BlogManifest): NextStep | null {
  const { recent } = splitArticles(manifest.posts);
  if (post.next) {
    const target = manifest.posts.find((p) => `/blog/${p.slug}` === post.next!.href);
    const title = post.next.title ?? target?.title;
    // Only in-site addresses: this comes from a content file.
    if (title && /^\/[a-z0-9]/i.test(post.next.href)) return { href: post.next.href, title, why: post.next.why };
  }
  if (isArchived(post)) return null;
  const others = recent.filter((p) => p.slug !== post.slug);
  const pick = others.find((p) => p.topic && p.topic === post.topic) ?? others[0];
  return pick ? { href: `/blog/${pick.slug}`, title: pick.title, why: pick.excerpt } : null;
}

export const articleDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const minutes = (n: number) => `${n} ${n === 1 ? 'minute' : 'minutes'}`;

// ── Read marks (this browser only) ───────────────────────────────────────────
const READ_KEY = 'blog:read';

export function readSlugs(): Set<string> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(READ_KEY) ?? '[]');
    return new Set(Array.isArray(saved) ? saved.filter((s): s is string => typeof s === 'string') : []);
  } catch { return new Set(); }
}

export function markAsRead(slug: string): void {
  const read = readSlugs();
  if (read.has(slug)) return;
  try { localStorage.setItem(READ_KEY, JSON.stringify([...read, slug])); } catch { /* storage blocked */ }
}
