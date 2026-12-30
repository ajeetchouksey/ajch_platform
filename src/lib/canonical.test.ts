import { afterEach, describe, expect, it } from 'vitest';
import { canonicalFor, setCanonical } from './canonical';

describe('canonicalFor', () => {
  it('gives each route its own address', () => {
    expect(canonicalFor('/')).toBe('https://aaryaai.dev/');
    expect(canonicalFor('/hol-labs')).toBe('https://aaryaai.dev/hol-labs');
  });
  it('drops trailing slashes so /blog and /blog/ are one page', () => {
    expect(canonicalFor('/blog/')).toBe('https://aaryaai.dev/blog');
  });
});

describe('setCanonical', () => {
  afterEach(() => document.head.querySelectorAll('link[rel="canonical"]').forEach((e) => e.remove()));

  it('replaces the home page canonical instead of adding a second one', () => {
    document.head.innerHTML += '<link rel="canonical" href="https://aaryaai.dev/">';
    setCanonical('/usecases');
    const links = document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]');
    expect(links).toHaveLength(1);
    expect(links[0].href).toBe('https://aaryaai.dev/usecases');
  });
});
