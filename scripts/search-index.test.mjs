import test from 'node:test';
import assert from 'node:assert/strict';
import { articleEntries, examEntry, isValidArticleTexts, isValidSearchIndex, labEntry, pageEntries, plain, toolEntries, useCaseEntry } from './lib/search-index.mjs';
import sections from '../src/data/sections.json' with { type: 'json' };
import toolGroups from '../src/data/tools.json' with { type: 'json' };

test('plain keeps words and drops markup and missing values', () => {
  assert.equal(plain('**Run** `az login`', ['one', { a: 'two' }], undefined, null), 'Run az login one two');
});

test('every page and tool can be found', () => {
  const entries = [...pageEntries(sections), ...toolEntries(toolGroups)];
  assert.ok(entries.length > 15);
  for (const e of entries) assert.ok(e.href && e.title && e.about, JSON.stringify(e));
  assert.equal(new Set(entries.map((e) => e.href)).size, entries.length);
});

test('an article is found by its question, and its full text stays in the other file', () => {
  const [e] = articleEntries([{ slug: 'a', title: 'T', excerpt: 'x', question: 'Why?', tags: ['rag'], date: '2026-01-01' }]);
  assert.equal(e.tags, 'Why? rag');
  assert.equal(e.text, undefined);
});

test('an exam is found by its code and by its tasks', () => {
  const e = examEntry({ id: 'ab100', examCode: 'AB-100', shortTitle: 'AB-100', title: 'Architect', domains: [{ title: 'Plan' }] }, { domains: [{ tasks: [{ title: 'Ground data', knowledge: ['Quality'] }] }] });
  assert.equal(e.title, 'AB-100: Architect');
  assert.match(e.tags, /ab100.*Plan/);
  assert.equal(e.text, 'Ground data. Quality.');
});

test('a lab and a use case without all their parts still get an entry', () => {
  assert.equal(labEntry({ id: 'l', title: 'L', tagline: 't' }, null).text, '');
  assert.equal(useCaseEntry({ id: 'u', title: 'U' }, 'p').about, 'p');
});

test('only entries the search page knows are written', () => {
  const ok = { kind: 'lab', href: '/hol-labs/a-1', title: 'T', about: '' };
  const valid = (e) => isValidSearchIndex(JSON.stringify([{ ...ok, ...e }]));
  assert.ok(valid({}));
  assert.ok(isValidSearchIndex(JSON.stringify([...pageEntries(sections), ...toolEntries(toolGroups)])));
  for (const bad of [{ kind: 'other' }, { href: 'javascript:alert(1)' }, { href: 'https://example.com/' }, { href: '/../x' }, { href: '//example.com' }, { title: '' }, { title: 5 }, { html: 'x' }, { date: 'soon' }, { text: 'a\u0000b' }]) assert.ok(!valid(bad), JSON.stringify(bad));
  assert.ok(!isValidSearchIndex('[]'));
});

test('article texts need plain slugs and plain text', () => {
  assert.ok(isValidArticleTexts('{"a-b":"text"}'));
  for (const bad of ['{}', '{"../a":"x"}', '{"a":1}']) assert.ok(!isValidArticleTexts(bad), bad);
});
