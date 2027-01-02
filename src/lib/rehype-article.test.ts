import { describe, expect, it } from 'vitest';
import { headingId, rehypeArticle } from './rehype-article';

const el = (tagName: string, children: unknown[] = [], properties = {}) => ({ type: 'element', tagName, properties, children });
const text = (value: string) => ({ type: 'text', value });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const run = (...children: unknown[]): any[] => { const tree = { type: 'root', children } as any; rehypeArticle()(tree); return tree.children; };

describe('rehypeArticle', () => {
  it('turns h1 into h2 and gives repeated headings different ids', () => {
    const out = run(el('h1', [text('Set up')]), el('h2', [text('Set up')]), el('h2', [text('???')]));
    expect(out.map((n) => [n.tagName, n.properties.id])).toEqual([['h2', 'set-up'], ['h2', 'set-up-2'], ['h2', 'section']]);
  });
  it('leaves "# comments" in code alone', () => expect(run(el('pre', [el('code', [text('# not a heading')])]))[0].children[0].tagName).toBe('code'));
  it('links a picture to its full size, but not one that is a link already', () => {
    const [p, a] = run(el('p', [el('img', [], { src: '/a.png' })]), el('a', [el('img', [], { src: '/b.png' })], { href: '/x' }));
    expect(p.children[0]).toMatchObject({ tagName: 'a', properties: { href: '/a.png' } });
    expect(a.children[0].tagName).toBe('img');
  });
  it('makes plain ids', () => expect(headingId('  What’s RAG? (v2)')).toBe('whats-rag-v2'));
});
