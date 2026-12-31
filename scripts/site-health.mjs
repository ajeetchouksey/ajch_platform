/**
 * site-health.mjs — is the live site working, readable and up to date?
 *
 * Run by .github/workflows/site-health.yml every day and after each deploy.
 *   node scripts/site-health.mjs
 * Exit 0: nothing to do. Exit 1: something needs attention (the report says what).
 * Exit 2: the check itself broke.
 *
 * Checks: every address in the sitemap (status, own canonical, title, readable text),
 * the app's files, what a search engine is told, links between pages, the services
 * around the site, and whether approved content is live.
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const SITE = 'https://aaryaai.dev';
/** Pages whose text must be in the HTML itself. /skillup is drawn by the app and not checked for text. */
const TEXT_PAGES = /^\/(start\/[^/]+|blog(\/[^/]+)?|usecases(\/[^/]+)?|hol-labs(\/[^/]+)?|maintainer)?$/;
const MIN_TEXT = 300;
const SEARCH_BOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const SERVICES = [
  { name: 'Role Prep', url: 'https://roleprep.aaryaai.dev/' },
  { name: 'Sign-in and progress service', url: 'https://api.aaryaai.dev/api/skillup/learners', headers: { Origin: SITE } },
];

const attr = (html, tag, name) => html.match(tag)?.[0].match(new RegExp(`${name}="([^"]*)"`))?.[1];
const pathOf = (url) => new URL(url, SITE).pathname.replace(/(.)\/$/, '$1');

/** What a reader without JavaScript gets from a page. */
export function readPage(html) {
  const body = html.slice(Math.max(0, html.search(/<body[\s>]/i)));
  return {
    title: html.match(/<title>([^<]*)<\/title>/i)?.[1].trim() ?? '',
    canonical: attr(html, /<link rel="canonical"[^>]*>/i, 'href'),
    noindex: /noindex/i.test(attr(html, /<meta name="robots"[^>]*>/i, 'content') ?? ''),
    text: body.replace(/<(script|style)[\s\S]*?<\/\1\s*>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
    links: [...new Set([...body.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)].map((m) => pathOf(m[1])))],
  };
}

/** Problems with one page listed in the sitemap. */
export function pageProblems(path, status, html) {
  if (status !== 200) return [`answers with HTTP ${status}`];
  const page = readPage(html);
  return [
    !page.title && 'has no title',
    // An unknown address gets the home page with status 200, so a wrong canonical also means "missing".
    page.canonical !== SITE + path && `says its address is ${page.canonical ?? 'nothing'} (missing page or wrong canonical)`,
    page.noindex && 'tells search engines not to list it',
    TEXT_PAGES.test(path) && page.text.length < MIN_TEXT && `has almost no readable text without JavaScript (${page.text.length} characters)`,
  ].filter(Boolean);
}

/** Group identical problems, so 65 broken articles are one line and not 65. */
export function groupProblems(found) {
  const groups = new Map();
  for (const { path, problem } of found) {
    const key = problem.replace(/\(\d+ characters\)/, '').replace(/https:\/\/\S+/, 'another address').trim();
    groups.set(key, [...(groups.get(key) ?? []), path]);
  }
  return [...groups].map(([problem, paths]) =>
    `${paths.length} page${paths.length > 1 ? 's' : ''}: ${problem}. ${paths.slice(0, 5).join(', ')}${paths.length > 5 ? ` and ${paths.length - 5} more` : ''}`);
}

/** Content changed on a vertical's main branch since the commit the site is pinned to. */
export function unpublished(vertical, compare) {
  const files = (compare.files ?? []).map((f) => f.filename).filter((f) => f.startsWith('content/'));
  return files.length ? `${vertical}: ${files.length} content file${files.length > 1 ? 's' : ''} approved but not live. Run the "Promote Content" workflow for ${vertical}.` : null;
}

async function get(url, options = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { ...options, signal: AbortSignal.timeout(20_000), headers: { 'User-Agent': 'AaryaAI-site-health/1.0', ...options.headers } });
      if (res.status < 500 || attempt === 3) return { status: res.status, body: await res.text() };
    } catch (err) {
      if (attempt === 3) return { status: 0, body: '', error: err.cause?.code ?? err.message };
    }
    await new Promise((r) => setTimeout(r, attempt * 3000));
  }
}

async function inBatches(items, size, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += size) out.push(...await Promise.all(items.slice(i, i + size).map(fn)));
  return out;
}

async function run() {
  const broken = [];
  const toDo = [];
  const { DEPLOY_CONCLUSION, DEPLOY_NAME = 'Deploy', GH_TOKEN } = process.env;
  if (DEPLOY_CONCLUSION && !['success', 'skipped', 'cancelled'].includes(DEPLOY_CONCLUSION)) broken.push(`"${DEPLOY_NAME}" ended with "${DEPLOY_CONCLUSION}", so the latest change may not be live.`);

  // Pages
  const sitemap = await get(`${SITE}/sitemap.xml`);
  const paths = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => pathOf(m[1]));
  if (paths.length < 20) broken.push(`The sitemap lists only ${paths.length} pages (HTTP ${sitemap.status}).`);
  const pages = await inBatches(paths, 8, async (path) => ({ path, ...await get(SITE + path) }));
  broken.push(...groupProblems(pages.flatMap((p) => pageProblems(p.path, p.status, p.body).map((problem) => ({ path: p.path, problem })))));

  // The app's own files, from the home page
  const home = pages.find((p) => p.path === '/')?.body ?? '';
  const assets = [...home.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]);
  if (!assets.length) broken.push('The home page loads no app files.');
  for (const a of await inBatches(assets, 8, async (path) => ({ path, ...await get(SITE + path) }))) {
    if (a.status !== 200 || /^\s*<!doctype/i.test(a.body)) broken.push(`App file ${a.path} is missing (HTTP ${a.status}).`);
  }

  // What a search engine is told, on the kinds of pages that should be found
  const sample = ['/', ...['/blog/', '/usecases/', '/hol-labs/'].map((s) => paths.find((p) => p.startsWith(s))).filter(Boolean)];
  for (const path of sample) {
    const res = await get(SITE + path, { headers: { 'User-Agent': SEARCH_BOT } });
    if (res.status !== 200) toDo.push(`A visitor that calls itself Googlebot gets HTTP ${res.status} on ${path}. Cloudflare may be blocking the imitation; check with Search Console's URL inspection.`);
    else if (readPage(res.body).noindex) broken.push(`Search engines are told not to list ${path}, while people get the normal page. The old aarya-og Worker is still in front of the site; delete it in Cloudflare.`);
  }

  // Links between pages
  const known = new Set(paths);
  const dead = new Map();
  for (const p of pages) {
    for (const link of readPage(p.body).links) {
      if (/^\/(blog|usecases|hol-labs|skillup|tools)\/[^/]+$/.test(link) && !known.has(link)) dead.set(link, p.path);
    }
  }
  for (const [link, from] of dead) toDo.push(`\`${from}\` links to \`${link.replaceAll('`', '')}\`, which is not a published page.`);

  // Services
  for (const s of SERVICES) {
    const res = await get(s.url, { headers: s.headers });
    if (res.status !== 200) broken.push(`${s.name} answers with ${res.status ? `HTTP ${res.status}` : res.error} (${s.url}).`);
  }

  // TEMPORARY: count comments per page (numbers only, no text). Removed before merge.
  {
    const ids = ['tools', ...["ccaf-domain-1", "ccaf-domain-2", "ccaf-domain-3", "ccaf-domain-4", "ccaf-domain-5", "ccaf-domain-6", "ccaf-domain-7", "ccaf-domain-8", "azure-ai-foundry-domain-1", "azure-ai-foundry-domain-2", "azure-ai-foundry-domain-3", "azure-ai-foundry-domain-4", "azure-ai-foundry-domain-5", "azure-ai-foundry-domain-6", "azure-ai-foundry-domain-7", "azure-ai-foundry-domain-8", "ccap-domain-1", "ccap-domain-2", "ccap-domain-3", "ccap-domain-4", "ccap-domain-5", "ccap-domain-6", "ccap-domain-7", "ccap-domain-8", "ccao-domain-1", "ccao-domain-2", "ccao-domain-3", "ccao-domain-4", "ccao-domain-5", "ccao-domain-6", "ccao-domain-7", "ccao-domain-8", "ccdv-domain-1", "ccdv-domain-2", "ccdv-domain-3", "ccdv-domain-4", "ccdv-domain-5", "ccdv-domain-6", "ccdv-domain-7", "ccdv-domain-8", "ghbp-domain-1", "ghbp-domain-2", "ghbp-domain-3", "ghbp-domain-4", "ghbp-domain-5", "ghbp-domain-6", "ghbp-domain-7", "ghbp-domain-8", "ab100-domain-1", "ab100-domain-2", "ab100-domain-3", "ab100-domain-4", "ab100-domain-5", "ab100-domain-6", "ab100-domain-7", "ab100-domain-8", "gh600-domain-1", "gh600-domain-2", "gh600-domain-3", "gh600-domain-4", "gh600-domain-5", "gh600-domain-6", "gh600-domain-7", "gh600-domain-8", "ab731-domain-1", "ab731-domain-2", "ab731-domain-3", "ab731-domain-4", "ab731-domain-5", "ab731-domain-6", "ab731-domain-7", "ab731-domain-8", "ghc-domain-1", "ghc-domain-2", "ghc-domain-3", "ghc-domain-4", "ghc-domain-5", "ghc-domain-6", "ghc-domain-7", "ghc-domain-8", "ai901-domain-1", "ai901-domain-2", "ai901-domain-3", "ai901-domain-4", "ai901-domain-5", "ai901-domain-6", "ai901-domain-7", "ai901-domain-8", "gh300-domain-1", "gh300-domain-2", "gh300-domain-3", "gh300-domain-4", "gh300-domain-5", "gh300-domain-6", "gh300-domain-7", "gh300-domain-8"], ...paths.flatMap((p) => { const m = p.match(/^\/(blog|usecases|hol-labs)\/([^/]+)$/); return m ? [`${{ blog: 'blog', usecases: 'usecase', 'hol-labs': 'hol-lab' }[m[1]]}-${m[2]}`] : []; })];
    const seen = {}; let total = 0;
    for (let i = 0; i < ids.length; i += 8) await Promise.all(ids.slice(i, i + 8).map(async (id) => {
      const r = await get(`https://api.aaryaai.dev/api/comment?contentId=${encodeURIComponent(id)}&limit=100`, { headers: { Origin: SITE } });
      seen[r.status] = (seen[r.status] ?? 0) + 1;
      if (r.status === 200) { const n = JSON.parse(r.body).comments.length; total += n; if (n) console.error(`comments ${id}: ${n}`); }
    }));
    console.error(`comment check: ${ids.length} pages, answers ${JSON.stringify(seen)}, total ${total}`);
  }
  // Approved content that isn't live
  const manifest = JSON.parse(readFileSync(new URL('../content-manifest.json', import.meta.url), 'utf-8'));
  for (const [vertical, { repo, sha }] of Object.entries(manifest)) {
    if (!repo || !sha) continue;
    const res = await get(`https://api.github.com/repos/${repo}/compare/${sha}...main`, { headers: GH_TOKEN ? { Authorization: `Bearer ${GH_TOKEN}` } : {} });
    if (res.status !== 200) { toDo.push(`Could not compare ${vertical} with ${repo} (HTTP ${res.status}).`); continue; }
    const line = unpublished(vertical, JSON.parse(res.body));
    if (line) toDo.push(line);
  }

  const part = (title, lines) => (lines.length ? [`## ${title}`, '', ...lines.map((l) => `- ${l}`), ''] : []);
  const report = [
    `Checked ${pages.length} pages of ${SITE} on ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC.`, '',
    ...part('Broken', broken), ...part('To do', toDo),
    ...(broken.length + toDo.length ? [] : ['Everything checked is working and up to date.', '']),
  ].join('\n');
  console.log(report);
  return broken.length + toDo.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().then((code) => { process.exitCode = code; }, (err) => { console.error(err); process.exitCode = 2; });
}
