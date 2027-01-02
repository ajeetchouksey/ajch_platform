import { describe, expect, it } from 'vitest';
import { searchSite, type SiteEntry } from './site-search';
import { searchTerms, termPattern } from './text-search';

const entries: SiteEntry[] = [
  { kind: 'article', href: '/blog/new', title: 'Cut your token cost', about: 'Short prompts.', date: '2026-10-01' },
  { kind: 'article', href: '/blog/old', title: 'Token notes', about: 'Old.', date: '2018-01-01' },
  { kind: 'tool', href: '/tools/token-counter', title: 'Token Counter', about: 'Estimate tokens.' },
  { kind: 'lab', href: '/hol-labs/a', title: 'First agent', about: 'Build one.', text: 'Run az login, then create the Foundry project and check its quota before you deploy.' },
  { kind: 'exam', href: '/skillup/ab100', title: 'AB-100: Architect', about: 'Practice.', tags: 'ab100. AB-100' },
];
const urls = (q: string, texts = {}) => searchSite(entries, texts, q).hits.map((h) => h.entry.href);

describe('site search', () => {
  it('finds every kind, with the archive last', () => expect(urls('tokens')).toEqual(['/tools/token-counter', '/blog/new', '/blog/old']));
  it('shows the closest when nothing has every word', () => {
    expect(searchSite(entries, {}, 'foundry quota elephant')).toMatchObject({ exact: false, hits: [{ entry: { href: '/hol-labs/a' } }] });
    expect(searchSite(entries, {}, 'foundry elephant zebra').hits).toEqual([]);
  });
  it('finds words inside a lab and shows where', () => expect(searchSite(entries, {}, 'foundry quota').hits[0].snippet).toMatch(/Foundry project/));
  it('uses the article texts once they are there', () => { expect(urls('caching')).toEqual([]); expect(urls('caching', { new: 'Prompt caching helps.' })).toEqual(['/blog/new']); });
  it('finds an exam code with or without the hyphen', () => { expect(urls('ab100')).toEqual(['/skillup/ab100']); expect(urls('AB-100')).toEqual(['/skillup/ab100']); });
  it('finds nothing without words', () => expect(urls(' ?! ')).toEqual([]));
});

describe('search words', () => {
  it('drops the small words of a question', () => expect(searchTerms('What is the cost of a token?')).toEqual(['cost', 'token']));
  it('keeps them when there is nothing else', () => expect(searchTerms('what is it')).toEqual(['what', 'is', 'it']));
  it('finds a singular from a plural, as a whole word', () => { expect('one doc').toMatch(termPattern(['docs'])!); expect('docker').not.toMatch(termPattern(['docs'])!); });
  it('matches only the start of a word', () => { expect('storage').not.toMatch(termPattern(['rag'])!); expect('rag-based').toMatch(termPattern(['rag'])!); });
});
