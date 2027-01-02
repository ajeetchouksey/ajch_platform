import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkText } from './check-brand.mjs';

const PAGE = 'src/features/new/Page.tsx';
const STYLE = 'src/features/new/page.css';
const ids = (file, text) => checkText(file, text).map((p) => p.rule);

test('each rule finds its problem on a new page', () => {
  assert.deepEqual(ids(PAGE, '<h1>Aarya — My AI Learning Hub</h1>'), ['name']);
  assert.deepEqual(ids(PAGE, '<p>Free forever, no account</p>'), ['free']);
  assert.deepEqual(ids(PAGE, "<p style={{ color: '#a78bfa' }}>"), ['colour']);
  assert.deepEqual(ids(PAGE, "<p style={{ color: 'rgba(1,2,3,0.5)' }}>"), ['colour']);
  assert.deepEqual(ids(PAGE, '<div className="glass-card p-4">'), ['effect']);
  assert.deepEqual(ids(PAGE, '<p className="text-[11px]">'), ['small-text']);
  assert.deepEqual(ids(PAGE, '<p className="font-bold uppercase">'), ['capitals']);
  assert.deepEqual(ids(PAGE, "<p style={{ background: 'var(--aa-gold)' }}>"), ['gold']);
  assert.deepEqual(ids(STYLE, '.a { background: linear-gradient(red, blue); }'), ['effect']);
  assert.deepEqual(ids(STYLE, '.a { font: 500 12px/1.4 var(--aa-font); text-transform: uppercase; }'), ['small-text', 'capitals']);
});

test('ordinary lines pass', () => {
  assert.deepEqual(ids(PAGE, '<a href="#main" className="text-[16px]">Discounts for free tiers, sugar-free</a>'), []);
  assert.deepEqual(ids(PAGE, "const issue = 'org/repo#142'; // uppercase"), []);
  assert.deepEqual(ids(STYLE, '.a { color: #11152f; font: 400 17px/1.5 var(--aa-font); background: var(--aa-gold); }'), []);
});

test('comments and lines marked brand-ok are skipped', () => {
  assert.deepEqual(ids(PAGE, "// was '#a78bfa'"), []);
  assert.deepEqual(ids(PAGE, "const c = '#a78bfa'; // brand-ok: a chart library needs it"), []);
  assert.deepEqual(ids(PAGE, "// brand-ok: a chart library needs it\nconst c = '#a78bfa';"), []);
  assert.deepEqual(ids(PAGE, "const c = '#a78bfa'; // brand-ok:"), ['colour'], 'a reason is needed');
});

test('files that cannot use the stylesheet are only checked for their words', () => {
  assert.deepEqual(ids('scripts/lib/page-body.mjs', "<p style=\"color:#fff\">100% free</p>"), ['free']);
});
