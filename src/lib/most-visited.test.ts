import { describe, expect, it } from 'vitest';
import { monthYear, mostVisited } from './most-visited';

const byPath = {
  '/': 1621,
  '/skillup': 395,
  '/skillup/ccaf': 306,
  '/skillup/ccaf/notes': 518,
  '/skillup/ab731/notes': 514,
  '/skillup/retired/notes': 900,
  '/blog/': 54,
  '/blog/rag': 300,
  '/blog/rag/': 9,
  '/admin/reactions': 43,
};
const exams = new Map([['ccaf', 'Claude Architect'], ['ab731', 'AB-731']]);

describe('mostVisited', () => {
  it('adds up every page of an item and sorts by views', () => {
    expect(mostVisited(byPath, 'skillup', exams)).toEqual([
      { title: 'Claude Architect', href: '/skillup/ccaf', views: 824 },
      { title: 'AB-731', href: '/skillup/ab731', views: 514 },
    ]);
  });

  it('counts an address with and without a trailing slash as one page', () => {
    expect(mostVisited(byPath, 'blog', new Map([['rag', 'RAG']]))).toEqual([{ title: 'RAG', href: '/blog/rag', views: 309 }]);
  });

  it('respects the limit and ignores bad counts', () => {
    expect(mostVisited(byPath, 'skillup', exams, 1)).toHaveLength(1);
    expect(mostVisited({ '/skillup/ccaf': Number.NaN, '/skillup/ab731': 0 }, 'skillup', exams)).toEqual([]);
  });
});

describe('monthYear', () => {
  it('names the month in UTC', () => expect(monthYear('2026-05-01')).toBe('May 2026'));
});
