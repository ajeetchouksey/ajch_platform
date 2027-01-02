/**
 * generate-og-shells.mjs
 *
 * Runs after `vite build`. For every public page (static routes, blog posts,
 * skillup exams, use cases and HOL labs) it writes a copy of
 * dist/index.html with that page's own title, description, canonical URL and
 * Open Graph / Twitter tags, e.g. dist/blog.html and dist/blog/{slug}.html.
 *
 * Articles, use cases, labs and their list pages also get their text (lib/page-body.mjs).
 * Search engines, AI assistants and link previews read these files; people get the
 * same page, which then loads the React app.
 *
 * Files are {page}.html, not {page}/index.html, on purpose: Cloudflare Pages
 * redirects /page to /page/ for the latter, so every canonical and sitemap
 * address would point at a redirect.
 */

import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { loadBlogIndex, loadBlogPostText, blogAssetUrl, loadSkillupCatalog, loadSkillupQuestionFile as loadSkillupJson, loadUsecasesSourceIntel, listUsecasesCaseFileIds, loadUsecaseCaseFile, loadHolLabsIndex, loadHolLabFile } from './lib/content-sources.mjs';
import { AUTHOR, BRAND, SITE, STATIC_ROUTES, renderShell, shellFile, splitUseCases } from './lib/page-meta.mjs';
import docs from '../src/data/docs.json' with { type: 'json' };
import sections from '../src/data/sections.json' with { type: 'json' };
import toolGroups from '../src/data/tools.json' with { type: 'json' };
import maintainer from '../src/data/maintainer.json' with { type: 'json' };
import { articleText } from './lib/article-text.mjs';
import { articleEntries, examEntry, labEntry, pageEntries, toolEntries, useCaseEntry } from './lib/search-index.mjs';
import { addPageBody, articleBody, authorBody, docBody, labBody, listBody, useCaseBody } from './lib/page-body.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root      = join(__dirname, '..');
const distDir   = join(root, 'dist');

const DEFAULT_IMAGE = `${SITE}/og-preview.png`;

// ── helpers ───────────────────────────────────────────────────────────────────

// Appends a page-specific JSON-LD <script> before </head>, alongside the
// site-wide WebSite/Organization block already in the template.
function injectJsonLd(html, jsonLd) {
  const script = `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>\n  </head>`;
  return html.replace('</head>', () => script);
}

function articleJsonLd({ url, title, description, image, datePublished, dateModified, author }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    image: image || DEFAULT_IMAGE,
    datePublished,
    dateModified: dateModified || datePublished,
    author: !author || author === AUTHOR.name ? AUTHOR : { '@type': 'Person', name: author },
    publisher: {
      '@type': 'Organization',
      name: BRAND.name,
      logo: { '@type': 'ImageObject', url: `${SITE}/favicon.svg` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  };
}

function learningResourceJsonLd({ url, title, description, level }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: title,
    description,
    url,
    provider: { '@type': 'Organization', name: BRAND.name, url: SITE },
    ...(level ? { educationalLevel: level } : {}),
  };
}

function writeShell(relPath, html) {
  const file = join(distDir, shellFile(relPath));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html, 'utf-8');
}

// ── load dist/index.html template ─────────────────────────────────────────────

let template;
try {
  template = readFileSync(join(distDir, 'index.html'), 'utf-8');
} catch {
  console.error('✗ generate-og-shells: dist/index.html not found — run vite build first');
  process.exit(1);
}

let count = 0;

/** Adds the text to a page the static-routes loop below has written. */
function fillPage(path, body, look) {
  const file = join(distDir, shellFile(path.slice(1)));
  writeFileSync(file, addPageBody(readFileSync(file, 'utf-8'), body, look), 'utf-8');
}

function fillListPage(path, items, look) {
  const { title, description } = STATIC_ROUTES.find((r) => r.path === path);
  fillPage(path, listBody(title, description, items), look);
}

// ── static routes ─────────────────────────────────────────────────────────────

for (const route of STATIC_ROUTES.filter(r => r.title)) {
  writeShell(route.path.slice(1), renderShell(template, {
    url: `${SITE}${route.path}`,
    title: `${route.title} | ${BRAND.name}`,
    description: route.description,
    type: 'website',
  }));
  count++;
}

// The search page has nothing of its own to list in a search engine.
writeShell('search', renderShell(template, { url: `${SITE}/search`, title: `Search | ${BRAND.name}`, description: 'Search the articles, use cases, labs, exams and tools on AaryaAI.', type: 'website', noindex: true }));
count++;
const docPages = docs.docs.map((d) => ({ href: `/docs/${d.id}`, title: d.title, text: d.text }));
const found = [...pageEntries(sections), ...pageEntries({ groups: [{ pages: docPages }] }), ...toolEntries(toolGroups)];

fillPage('/maintainer', authorBody(maintainer));
for (const d of docs.docs) fillPage(`/docs/${d.id}`, docBody(d, readFileSync(join(root, 'public', 'content', 'platform-docs', `${d.id}.md`), 'utf-8')));
fillListPage('/docs', docPages);
fillListPage('/home', sections.groups.flatMap((g) => g.pages).map(({ href, title, text }) => ({ href, title, text })), { look: 'site' });
fillListPage('/tools', toolGroups.flatMap((g) => g.tools).map((t) => ({ href: `/tools/${t.id}`, title: t.title, text: t.description })), { look: 'site' });

// ── blog posts ────────────────────────────────────────────────────────────────

const blogIndex = await loadBlogIndex();
const posts = blogIndex.posts.filter(p => !p.draft);
const texts = new Map();
for (let i = 0; i < posts.length; i += 10) {
  await Promise.all(posts.slice(i, i + 10).map(async (p) => texts.set(p.slug, await loadBlogPostText(p.slug))));
}

// The same split as the app (src/lib/articles.ts): recent articles on /blog, the rest on /blog/archive.
const ARCHIVE_BEFORE = '2021-01-01';
const postItem = (p) => ({ href: `/blog/${p.slug}`, title: p.title, text: p.shortAnswer ?? p.excerpt });
const archive = posts.filter((p) => p.date < ARCHIVE_BEFORE);
fillListPage('/blog', [
  ...posts.filter((p) => p.date >= ARCHIVE_BEFORE).map(postItem),
  ...(archive.length ? [{ href: '/blog/archive', title: 'Earlier articles', text: `${archive.length} earlier articles on Azure, DevOps and containers.` }] : []),
], { look: 'articles' });
fillListPage('/blog/archive', archive.map(postItem), { look: 'articles' });

found.push(...articleEntries(posts));
// Full text for the search box on /blog, and for /search.
writeFileSync(join(distDir, 'blog-search.json'), JSON.stringify(Object.fromEntries(posts.map((p) => [p.slug, articleText(texts.get(p.slug))]))), 'utf-8');

for (const post of posts) {
  const url = `${SITE}/blog/${post.slug}`;
  const title = `${post.title} | ${BRAND.name}`;
  const description = post.excerpt || `Read "${post.title}" on ${BRAND.name}.`;
  let html = addPageBody(renderShell(template, { url, title, description, type: 'article' }), articleBody(post, texts.get(post.slug), blogAssetUrl), { look: 'articles' });
  html = injectJsonLd(html, articleJsonLd({
    url, title: post.title, description,
    datePublished: post.date,
    dateModified: post.updated,
    author: post.author,
  }));
  writeShell(`blog/${post.slug}`, html);
  count++;
}

// ── skillup exams ─────────────────────────────────────────────────────────────

const skillupCatalog = await loadSkillupCatalog();
if (skillupCatalog) {
  const exams = (skillupCatalog.exams || []).filter(e => e.available && !e.deprecatedAt);

  for (const exam of exams) {
    found.push(examEntry(exam, exam.taskStatementsFile ? await loadSkillupJson(exam.taskStatementsFile) : null));
    const url = `${SITE}/skillup/${exam.id}`;
    const title = `${exam.title} (${exam.shortTitle}) | ${BRAND.name}`;
    const description = exam.description || `Practitioner-built certification prep for ${exam.shortTitle} on ${BRAND.name}.`;
    let html = renderShell(template, { url, title, description, type: 'website' });
    html = injectJsonLd(html, learningResourceJsonLd({
      url, title: exam.title, description, level: exam.contentLevel,
    }));
    writeShell(`skillup/${exam.id}`, html);
    count++;
  }
}

// ── use cases ─────────────────────────────────────────────────────────────────

const usecasesIntel = await loadUsecasesSourceIntel();
if (usecasesIntel) {
  const { written, unwritten } = splitUseCases(usecasesIntel, await listUsecasesCaseFileIds().catch(() => []));

  const items = [];
  for (const useCase of written) {
    // The case file is what the app shows; the summary file is the fallback, as in the app.
    const full = (await loadUsecaseCaseFile(useCase.id)) ?? useCase;
    const problem = useCase.problem ?? full.problem;
    found.push(useCaseEntry(full, problem ?? ''));
    items.push({ href: `/usecases/${useCase.id}`, title: useCase.title, text: problem });
    const html = renderShell(template, {
      url:         `${SITE}/usecases/${useCase.id}`,
      title:       `${useCase.title} | ${BRAND.name}`,
      description: problem || `Enterprise AI agent use case: ${useCase.title} on ${BRAND.name}.`,
      type:        'article',
    });
    writeShell(`usecases/${useCase.id}`, problem ? addPageBody(html, useCaseBody(full), { look: 'site' }) : html);
    count++;
  }
  fillListPage('/usecases', items, { look: 'site' });

  // Not written yet: reachable, but kept out of search until there is something to read.
  for (const useCase of unwritten) {
    writeShell(`usecases/${useCase.id}`, renderShell(template, {
      url:         `${SITE}/usecases/${useCase.id}`,
      title:       `${useCase.title} (planned) | ${BRAND.name}`,
      description: `${useCase.title} is a planned use case on ${BRAND.name}. The full write-up is not published yet.`,
      type:        'website',
      noindex:     true,
    }));
    count++;
  }
}

// ── HOL labs ──────────────────────────────────────────────────────────────────

const holLabsIndex = await loadHolLabsIndex();
for (const summary of holLabsIndex?.labs ?? []) {
  const url = `${SITE}/hol-labs/${summary.id}`;
  const lab = await loadHolLabFile(summary.id);
  const description = lab?.problemStatement || summary.tagline;
  found.push(labEntry(summary, lab));
  const html = renderShell(template, { url, title: `${summary.title} | ${BRAND.name}`, description, type: 'article' });
  writeShell(`hol-labs/${summary.id}`, injectJsonLd(lab ? addPageBody(html, labBody(lab), { look: 'site' }) : html, learningResourceJsonLd({
    url, title: summary.title, description, level: summary.difficulty,
  })));
  count++;
}

fillListPage('/hol-labs', (holLabsIndex?.labs ?? []).map((l) => ({ href: `/hol-labs/${l.id}`, title: l.title, text: l.tagline })), { look: 'site' });

writeFileSync(join(distDir, 'site-search.json'), JSON.stringify(found), 'utf-8');

console.log(`✓ generate-og-shells: wrote ${count} OG shell files into dist/`);
