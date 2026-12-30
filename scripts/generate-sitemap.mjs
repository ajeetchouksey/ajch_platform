/**
 * generate-sitemap.mjs
 *
 * Runs after `vite build` (alongside generate-og-shells.mjs, which it reuses
 * the content loaders from). Writes dist/sitemap.xml covering every static
 * public route plus every individual blog post, skillup exam, role-prep pack,
 * HOL lab and written use case — the same content-backed pages generate-og-shells.mjs already
 * makes crawlable with per-page metadata. Replaces the old hand-maintained
 * public/sitemap.xml, which only listed 7 top-level routes.
 */

import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { loadBlogIndex, loadSkillupCatalog, loadInterviewsIndex, loadUsecasesSourceIntel, listUsecasesCaseFileIds, loadHolLabsIndex } from './lib/content-sources.mjs';
import { SITE, STATIC_ROUTES, splitUseCases } from './lib/page-meta.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root      = join(__dirname, '..');
const distDir   = join(root, 'dist');

const TODAY = new Date().toISOString().slice(0, 10);

// Full XML escaping, not just &amp; — path/lastmod ultimately come from
// network-fetched content (blog slugs, use case ids, etc.), so every dynamic
// value written into the file needs the full XML-special-character set escaped,
// not just a partial subset (CodeQL js/http-to-file-access).
function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function urlEntry(path, { lastmod, changefreq, priority }) {
  return [
    '  <url>',
    `    <loc>${esc(SITE + path)}</loc>`,
    `    <lastmod>${esc(lastmod || TODAY)}</lastmod>`,
    `    <changefreq>${esc(changefreq)}</changefreq>`,
    `    <priority>${esc(priority)}</priority>`,
    '  </url>',
  ].join('\n');
}

const entries = [];

// ── static public routes ─────────────────────────────────────────────────────
for (const route of STATIC_ROUTES) {
  entries.push(urlEntry(route.path, route));
}

// ── blog posts ────────────────────────────────────────────────────────────────

const blogIndex = await loadBlogIndex();
for (const post of blogIndex.posts.filter(p => !p.draft)) {
  entries.push(urlEntry(`/blog/${post.slug}`, {
    lastmod: post.updated || post.date,
    changefreq: 'monthly',
    priority: '0.7',
  }));
}

// ── skillup exams ─────────────────────────────────────────────────────────────

const skillupCatalog = await loadSkillupCatalog();
if (skillupCatalog) {
  for (const exam of (skillupCatalog.exams || []).filter(e => e.available)) {
    entries.push(urlEntry(`/skillup/${exam.id}`, {
      lastmod: exam.contentUpdatedAt || skillupCatalog.generated,
      changefreq: 'weekly',
      priority: '0.8',
    }));
  }
}

// ── role-prep packs ──────────────────────────────────────────────────────────

const interviewsIndex = await loadInterviewsIndex();
if (interviewsIndex) {
  for (const role of (interviewsIndex.roles || []).filter(r => r.available)) {
    entries.push(urlEntry(`/roleprep/${role.id}`, {
      lastmod: interviewsIndex.generated,
      changefreq: 'monthly',
      priority: '0.6',
    }));
  }
}

// ── use cases ─────────────────────────────────────────────────────────────────

const usecasesIntel = await loadUsecasesSourceIntel();
if (usecasesIntel) {
  const { written } = splitUseCases(usecasesIntel, await listUsecasesCaseFileIds().catch(() => []));
  for (const useCase of written) {
    entries.push(urlEntry(`/usecases/${useCase.id}`, {
      lastmod: usecasesIntel.generated,
      changefreq: 'monthly',
      priority: '0.6',
    }));
  }
}

// ── HOL labs ──────────────────────────────────────────────────────────────────

const holLabsIndex = await loadHolLabsIndex();
for (const lab of holLabsIndex?.labs ?? []) {
  entries.push(urlEntry(`/hol-labs/${lab.id}`, {
    lastmod: lab.updatedDate || lab.publishedDate,
    changefreq: 'monthly',
    priority: '0.7',
  }));
}

// ── write ─────────────────────────────────────────────────────────────────────

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;

writeFileSync(join(distDir, 'sitemap.xml'), xml, 'utf-8');
console.log(`✓ generate-sitemap: wrote ${entries.length} URLs to dist/sitemap.xml`);
