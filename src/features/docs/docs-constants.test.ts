import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import docs from '@/data/docs.json';
import { splitDoc } from './docs-constants';

const DIR = 'public/content/platform-docs';

describe('docs', () => {
  it('splits a text at its headings', () => {
    expect(splitDoc('Opening.\n\n## Before you write\n\nOne.\n\n### Detail\n\nTwo.')).toEqual({
      opening: 'Opening.',
      sections: [{ id: 'before-you-write', title: 'Before you write', text: 'One.\n\n### Detail\n\nTwo.' }],
    });
  });

  it('lists every text there is, each with an opening and unique headings', () => {
    expect(docs.docs.map((d) => `${d.id}.md`).sort()).toEqual(readdirSync(DIR).sort());
    for (const { id } of docs.docs) {
      const { opening, sections } = splitDoc(readFileSync(`${DIR}/${id}.md`, 'utf-8'));
      expect(opening).not.toBe('');
      expect(new Set(sections.map((s) => s.id)).size).toBe(sections.length);
    }
  });
});
