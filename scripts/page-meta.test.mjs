import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BRAND, renderShell, shellFile, splitUseCases, STATIC_ROUTES } from './lib/page-meta.mjs';

const template = readFileSync(new URL('../index.html', import.meta.url), 'utf-8');
const page = { url: 'https://aaryaai.dev/hol-labs', title: 'Labs & "more" $&', description: 'Save $1' };

test('a shell describes its own page, not the home page', () => {
  const html = renderShell(template, page);
  assert.match(html, /<link rel="canonical" href="https:\/\/aaryaai\.dev\/hol-labs" \/>/);
  assert.match(html, /<title>Labs &amp; &quot;more&quot; \$&amp;<\/title>/);
  assert.match(html, /<meta name="description" content="Save \$1" \/>/);
  assert.equal(html.match(/rel="canonical"/g).length, 1);
  assert.doesNotMatch(html, /name="robots"/);
});

test('noindex is added only when asked for', () => {
  assert.match(renderShell(template, { ...page, noindex: true }), /<meta name="robots" content="noindex, follow" \/>/);
});

test('a template without a canonical tag fails loudly', () => {
  assert.throws(() => renderShell(template.replace(/<link rel="canonical"[^>]*>/, ''), page), /no canonical/);
});

test('every static route except the home page has a title and description', () => {
  for (const r of STATIC_ROUTES.filter((x) => x.path !== '/')) assert.ok(r.title && r.description, r.path);
});

test('use cases are split by whether a case file exists', () => {
  const intel = { featuredUseCases: [{ id: 'a' }], catalogUseCases: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] };
  const { written, unwritten } = splitUseCases(intel, ['a', 'b']);
  assert.deepEqual(written.map((u) => u.id), ['a', 'b']);
  assert.deepEqual(unwritten.map((u) => u.id), ['c']);
  assert.equal(splitUseCases(intel, []).unwritten.length, 0);
});

test('a page path from content cannot escape the output folder', () => {
  assert.equal(shellFile('hol-labs/my-lab'), 'hol-labs/my-lab.html');
  for (const bad of ['blog/../../x', '../x', '/etc/x', 'blog/', 'blog/a.b', 'a\\b', '']) assert.throws(() => shellFile(bad), /unsafe/);
});

test('the site has one name, and index.html uses it', () => {
  const site = JSON.parse(template.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  for (const node of site['@graph']) assert.equal(node.name, BRAND.name);
  assert.ok(template.includes(`<meta property="og:site_name"   content="${BRAND.name}" />`));
  const text = template + JSON.stringify(STATIC_ROUTES);
  assert.doesNotMatch(text, /Learning Hub|\bAarya\b/);
  assert.doesNotMatch(text, /\bfree\b/i, 'we do not sell the site as free');
});
