import { describe, expect, it } from 'vitest';
import type { BlogManifest, BlogPostMeta } from '@/types/content';
import { groupByTopic, groupByYear, markAsRead, nextStep, readSlugs, splitArticles } from './articles';
import { searchArticles } from './article-search';
import { searchTerms } from './text-search';

const post = (slug: string, date: string, more: Partial<BlogPostMeta> = {}) =>
  ({ slug, date, title: slug, excerpt: '', author: 'A', tags: [], category: 'Azure', readingTime: 1, featured: false, draft: false, ...more }) as BlogPostMeta;
const posts = [post('old', '2017-05-01'), post('a', '2026-01-01', { topic: 'x' }), post('b', '2026-02-01'), post('hidden', '2026-03-01', { draft: true })];
const manifest = (p: BlogPostMeta[]) => ({ posts: p }) as unknown as BlogManifest;

describe('articles', () => {
  it('splits recent from archived, newest first, without drafts', () => {
    const { recent, archive } = splitArticles(posts);
    expect(recent.map((p) => p.slug)).toEqual(['b', 'a']);
    expect(archive.map((p) => p.slug)).toEqual(['old']);
  });
  it('shows an article whose topic is missing or unknown', () => {
    const groups = groupByTopic([posts[1], posts[2], post('c', '2026-01-02', { topic: 'gone' })], [{ id: 'x', title: 'X', intro: '' }, { id: 'empty', title: 'E', intro: '' }]);
    expect(groups.map((g) => [g.id, g.posts.length])).toEqual([['x', 1], ['more', 2]]);
  });
  it('groups by year', () => expect(groupByYear(splitArticles(posts).recent)[0].year).toBe('2026'));
  it('picks one next step', () => {
    expect(nextStep(posts[1], manifest(posts))?.href).toBe('/blog/b');
    expect(nextStep(posts[0], manifest(posts))).toBeNull();
    const picked = post('p', '2026-01-01', { next: { href: '/usecases/claims', title: 'Claims', why: 'w' } });
    expect(nextStep(picked, manifest(posts))?.title).toBe('Claims');
  });
  it.each(['https://evil.test', '//evil.test', 'javascript:alert(1)'])('never links to %s as a next step', (href) => {
    expect(nextStep(post('p', '2026-01-01', { next: { href, title: 'x', why: '' } }), manifest(posts))?.href).toBe('/blog/b');
  });
  it('remembers read articles once and survives broken storage', () => {
    markAsRead('a'); markAsRead('a');
    expect([...readSlugs()]).toEqual(['a']);
    localStorage.setItem('blog:read', '{oops');
    expect(readSlugs().size).toBe(0);
  });
});

describe('article search', () => {
  const list = [post('storage', '2017-01-01', { title: 'Azure storage' }), post('rag', '2026-01-01', { title: 'Good answers' }), post('tokens', '2025-01-01', { title: 'Token budgets' })];
  const texts = { rag: 'Before. We use RAG with reranking to choose the passages.', storage: 'Files' };
  it('matches whole word starts, so "rag" does not find "storage"', () => {
    const found = searchArticles(list, texts, 'rag');
    expect(found.map((f) => f.post.slug)).toEqual(['rag']);
    expect(found[0].snippet).toContain('RAG');
  });
  it('needs every word', () => expect(searchArticles(list, texts, 'rag storage')).toEqual([]));
  it('finds a singular from a plural', () => expect(searchArticles(list, texts, 'budgets token')).toHaveLength(1));
  it('works without the full text', () => expect(searchArticles(list, {}, 'azure')).toHaveLength(1));
  it('ignores punctuation and special characters', () => { expect(searchTerms('(a+)* ?')).toEqual(['a']); expect(searchArticles(list, texts, '***')).toEqual([]); });
});
