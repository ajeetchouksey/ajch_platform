import { test } from 'node:test';
import assert from 'node:assert/strict';
import { articleText } from './lib/article-text.mjs';

test('keeps the words and the code, drops front matter, diagrams and markup', () => {
  const md = '---\ntitle: secret\n---\n\n## Big **idea**\n\nSee [the docs](https://x.test/y).\n\n```mermaid\nflowchart LR\n A-->B\n```\n\n```bash\naz group create <name>\n```\n\n<div class="note-trap">Careful</div>\n\n| a | b |\n|---|---|\n| one | two |\n';
  assert.equal(articleText(md), 'Big idea See the docs. az group create <name> Careful a b one two');
});

test('handles Windows line endings', () => {
  assert.equal(articleText('---\r\nt: x\r\n---\r\n\r\nHello\r\nyou'), 'Hello you');
});
