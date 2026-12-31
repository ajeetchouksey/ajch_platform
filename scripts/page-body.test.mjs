import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { addPageBody, articleBody, labBody, useCaseBody } from './lib/page-body.mjs';

const template = readFileSync(new URL('../index.html', import.meta.url), 'utf-8');
const post = { title: 'A <b> & $& title', author: 'Ajeet Chouksey', date: '2026-08-24' };
const article = (md) => addPageBody(template, articleBody(post, md, (p) => p.replace('/content', 'https://cdn/content')));

test('an article has its title, byline and text, and the app root stays empty', () => {
  const html = article('---\ntitle: x\n---\n\nHello **you**.\n\n![pic](/content/blog/images/a.png)');
  assert.ok(html.includes('<h1>A &lt;b&gt; &amp; $&amp; title</h1>'));
  assert.match(html, /By <a href="\/maintainer" rel="author">Ajeet Chouksey<\/a>/);
  assert.ok(html.includes('Hello <strong>you</strong>.'));
  assert.ok(html.includes('src="https://cdn/content/blog/images/a.png"'));
  assert.ok(!html.includes('title: x'));
  assert.ok(html.includes('<div id="root"></div>'));
});

test('raw HTML and script links in content are not written into the page', () => {
  const html = article('<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n[x](javascript:alert(1))\n\nend');
  assert.ok(!/alert\(1\)<\/script>|onerror|javascript:/.test(html));
});

test('diagram source is left out, other code stays', () => {
  const html = article('```mermaid\nflowchart TD\n```\n\n```ts\nconst a = 1\n```');
  assert.ok(!html.includes('flowchart TD'));
  assert.ok(html.includes('const a = 1'));
});

test('labs and use cases tolerate missing optional parts', () => {
  assert.match(addPageBody(template, useCaseBody({ title: 'T', problem: 'P' })), /The problem<\/h2><p>P/);
  assert.match(addPageBody(template, labBody({ title: 'T', tagline: 't', steps: [{ order: 1, title: 'Go', instructions: 'Run `x`' }] })), /1\. Go<\/h3><p>Run <code>x/);
});

test('a template without an empty root fails the build', () => assert.throws(() => addPageBody('<body></body>', 'x'), /no empty #root/));
