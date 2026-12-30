/**
 * generate-og-shells.mjs
 *
 * Runs after `vite build`. For every public page (static routes, blog posts,
 * skillup exams, role-prep packs, use cases and HOL labs) it writes a copy of
 * dist/index.html with that page's own title, description, canonical URL and
 * Open Graph / Twitter tags, e.g. dist/blog.html and dist/blog/{slug}.html.
 *
 * Search engines and link previews read these tags; people get the same page,
 * which then loads the React app.
 *
 * Files are {page}.html, not {page}/index.html, on purpose: Cloudflare Pages
 * redirects /page to /page/ for the latter, so every canonical and sitemap
 * address would point at a redirect.
 */

import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { loadBlogIndex, loadSkillupCatalog, loadInterviewsIndex, loadUsecasesSourceIntel, listUsecasesCaseFileIds, loadUsecaseCaseFile, loadHolLabsIndex, loadHolLabFile } from './lib/content-sources.mjs';
import { SITE, STATIC_ROUTES, renderShell, shellFile, splitUseCases } from './lib/page-meta.mjs';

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
    author: { '@type': 'Person', name: author || 'Aarya' },
    publisher: {
      '@type': 'Organization',
      name: 'Aarya — My AI Learning Hub',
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
    provider: { '@type': 'Organization', name: 'Aarya — My AI Learning Hub', url: SITE },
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

// ── static routes ─────────────────────────────────────────────────────────────

for (const route of STATIC_ROUTES.filter(r => r.title)) {
  writeShell(route.path.slice(1), renderShell(template, {
    url: `${SITE}${route.path}`,
    title: `${route.title} | Aarya`,
    description: route.description,
    type: 'website',
  }));
  count++;
}

// ── blog posts ────────────────────────────────────────────────────────────────

const blogIndex = await loadBlogIndex();
const posts = blogIndex.posts.filter(p => !p.draft);

for (const post of posts) {
  const url = `${SITE}/blog/${post.slug}`;
  const title = `${post.title} | Aarya`;
  const description = post.excerpt || `Read "${post.title}" on Aarya — My AI Learning Hub.`;
  let html = renderShell(template, { url, title, description, type: 'article' });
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
  const exams = (skillupCatalog.exams || []).filter(e => e.available);

  for (const exam of exams) {
    const url = `${SITE}/skillup/${exam.id}`;
    const title = `${exam.title} (${exam.shortTitle}) | Aarya`;
    const description = exam.description || `Practitioner-built certification prep for ${exam.shortTitle} on Aarya.`;
    let html = renderShell(template, { url, title, description, type: 'website' });
    html = injectJsonLd(html, learningResourceJsonLd({
      url, title: exam.title, description, level: exam.contentLevel,
    }));
    writeShell(`skillup/${exam.id}`, html);
    count++;
  }
}

// ── role-prep packs ──────────────────────────────────────────────────────────

const interviewsIndex = await loadInterviewsIndex();
if (interviewsIndex) {
  const roles = (interviewsIndex.roles || []).filter(r => r.available);

  for (const role of roles) {
    const html = renderShell(template, {
      url:         `${SITE}/roleprep/${role.id}`,
      title:       `${role.title} — Interview Prep | Aarya`,
      description: role.description || `Interview prep pack for ${role.title} on Aarya.`,
      type:        'article',
    });
    writeShell(`roleprep/${role.id}`, html);
    count++;
  }
}

// ── use cases ─────────────────────────────────────────────────────────────────

const usecasesIntel = await loadUsecasesSourceIntel();
if (usecasesIntel) {
  const { written, unwritten } = splitUseCases(usecasesIntel, await listUsecasesCaseFileIds().catch(() => []));

  for (const useCase of written) {
    // A few finished cases are only a title in the summary file; their case file has the text.
    const problem = useCase.problem ?? (await loadUsecaseCaseFile(useCase.id))?.problem;
    writeShell(`usecases/${useCase.id}`, renderShell(template, {
      url:         `${SITE}/usecases/${useCase.id}`,
      title:       `${useCase.title} | Aarya Use Cases`,
      description: problem || `Enterprise AI agent use case: ${useCase.title} on Aarya.`,
      type:        'article',
    }));
    count++;
  }

  // Not written yet: reachable, but kept out of search until there is something to read.
  for (const useCase of unwritten) {
    writeShell(`usecases/${useCase.id}`, renderShell(template, {
      url:         `${SITE}/usecases/${useCase.id}`,
      title:       `${useCase.title} (planned) | Aarya Use Cases`,
      description: `${useCase.title} is a planned use case on Aarya. The full write-up is not published yet.`,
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
  const description = (await loadHolLabFile(summary.id))?.problemStatement || summary.tagline;
  const html = renderShell(template, { url, title: `${summary.title} | Aarya HOL Labs`, description, type: 'article' });
  writeShell(`hol-labs/${summary.id}`, injectJsonLd(html, learningResourceJsonLd({
    url, title: summary.title, description, level: summary.difficulty,
  })));
  count++;
}

console.log(`✓ generate-og-shells: wrote ${count} OG shell files into dist/`);
