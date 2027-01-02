import assert from 'node:assert/strict';
import test from 'node:test';
import { loadBlogPostText, promoted } from './lib/content-sources.mjs';

const sha = 'a'.repeat(40);

test('a promoted vertical needs a plain repo name and commit, as both end up in a git command', () => {
  assert.deepEqual(promoted('blog', { blog: { repo: 'owner/repo', sha } }), { repo: 'owner/repo', sha });
  assert.equal(promoted('blog', {}), undefined);
  assert.throws(() => promoted('blog', { blog: { repo: 'owner/repo/../x', sha } }), /invalid repo/);
  assert.throws(() => promoted('blog', { blog: { repo: '--upload-pack=x', sha } }), /invalid repo/);
  assert.throws(() => promoted('blog', { blog: { repo: 'owner/repo', sha: '--force' } }), /invalid sha/);
});

test('a file outside the content folder is refused', async () => {
  await assert.rejects(loadBlogPostText('../../../package'), /unsafe path/);
});
