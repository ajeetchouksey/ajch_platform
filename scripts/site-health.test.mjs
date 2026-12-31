import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SITE, groupProblems, pageProblems, readPage, unpublished } from './site-health.mjs';

const page = ({ path = '/blog/a', robots = '', body = 'word '.repeat(100) } = {}) =>
  `<html><head><title>A</title><link rel="canonical" href="${SITE}${path}" />${robots}</head><body><script>var x='${'y'.repeat(500)}'</script><main>${body}</main></body></html>`;

test('a good page has no problems', () => assert.deepEqual(pageProblems('/blog/a', 200, page()), []));

test('scripts do not count as readable text', () => {
  assert.match(pageProblems('/blog/a', 200, page({ body: '' }))[0], /no readable text/);
  assert.deepEqual(pageProblems('/skillup/a', 200, page({ path: '/skillup/a', body: '' })), []);
});

test('the home page served for a missing address is caught', () => {
  assert.match(pageProblems('/blog/gone', 200, page({ path: '/' }))[0], /missing page/);
});

test('noindex and error answers are caught', () => {
  assert.match(pageProblems('/blog/a', 200, page({ robots: '<meta name="robots" content="noindex, follow" />' }))[0], /not to list/);
  assert.deepEqual(pageProblems('/blog/a', 503, ''), ['answers with HTTP 503']);
});

test('links are read without query, hash or trailing slash', () => {
  assert.deepEqual(readPage('<body><a href="/blog/x/#top">x</a><a class="b" href="/blog/x?y=1">x</a><a href="https://e.com/">e</a></body>').links, ['/blog/x']);
});

test('the same problem on many pages is one line', () => {
  const lines = groupProblems([1, 2, 3, 4, 5, 6].map((n) => ({ path: `/blog/${n}`, problem: `has almost no text (${n} characters)` })));
  assert.equal(lines.length, 1);
  assert.match(lines[0], /^6 pages: .* and 1 more$/);
});

test('only changed content counts as waiting to go live', () => {
  assert.equal(unpublished('blog', { files: [{ filename: 'README.md' }] }), null);
  assert.match(unpublished('blog', { files: [{ filename: 'content/blog/index.json' }] }), /1 content file approved/);
});
