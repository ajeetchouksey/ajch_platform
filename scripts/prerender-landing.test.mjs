import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import landing from '../src/features/landing/meta.json' with { type: 'json' };
import { SITE, STATIC_ROUTES, renderShell } from './lib/page-meta.mjs';
import { fillRoot } from './prerender-landing.mjs';

const template = readFileSync(new URL('../index.html', import.meta.url), 'utf-8');

test('each landing page gets its own title, address and text', () => {
  for (const [path, { title, description }] of Object.entries(landing)) {
    const html = fillRoot(renderShell(template, { url: SITE + path, title, description, type: 'website' }), path, '<h1>Hi $& there</h1>');
    assert.ok(html.includes(`<link rel="canonical" href="${SITE}${path}" />`));
    assert.ok(html.includes('<h1>Hi $& there</h1>'), 'text is inserted as is');
  }
});

test('the home page text is cleared when its file is served for another address', () => {
  assert.match(fillRoot(template, '/', '<p>x</p>'), /pathname!=='\/'/);
  assert.doesNotMatch(fillRoot(template, '/start/labs', '<p>x</p>'), /pathname!=='\/'/);
});

test('a template without an empty root fails the build', () => {
  assert.throws(() => fillRoot('<div id="app"></div>', '/', 'x'), /no empty #root/);
});

test('every landing page is in the sitemap list once', () => {
  const paths = STATIC_ROUTES.map((r) => r.path);
  for (const path of Object.keys(landing)) assert.equal(paths.filter((p) => p === path).length, 1, path);
});
