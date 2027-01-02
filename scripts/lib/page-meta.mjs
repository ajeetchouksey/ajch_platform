/**
 * Shared by generate-og-shells.mjs and generate-sitemap.mjs, so every address in
 * the sitemap also gets a page with its own title, description and canonical URL.
 */

import brand from '../../src/data/brand.json' with { type: 'json' };
import maintainer from '../../src/data/maintainer.json' with { type: 'json' };
import sections from '../../src/data/sections.json' with { type: 'json' };
import toolGroups from '../../src/data/tools.json' with { type: 'json' };
import docs from '../../src/data/docs.json' with { type: 'json' };
import landing from '../../src/features/landing/meta.json' with { type: 'json' };

export const BRAND = brand;
export const SITE = 'https://aaryaai.dev';
const DEFAULT_IMAGE = `${SITE}/og-preview.png`;

/** Who writes AaryaAI, as search engines should know them. Facts come from src/data/maintainer.json. */
export const AUTHOR = {
  '@type': 'Person',
  '@id': `${SITE}/#ajeet-chouksey`,
  name: 'Ajeet Chouksey',
  alternateName: maintainer.name,
  url: `${SITE}/maintainer`,
  jobTitle: maintainer.title,
  sameAs: maintainer.links.map((l) => l.url),
};

// Marketing/content-facing routes only — excludes admin/maintainer/auth/profile/
// dashboard/monitoring (private or utility) and redirect-only routes (/learn,
// /exams, /analytics). `title: null` = keep index.html's own.
export const STATIC_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0', title: null },
  // prerender-landing.mjs later replaces these pages with ones that also hold the page text.
  ...Object.entries(landing).filter(([path]) => path !== '/').map(([path, { title, description }]) => ({ path, changefreq: 'monthly', priority: '0.8', title, description })),
  { path: '/skillup', changefreq: 'weekly', priority: '0.9', title: 'SkillUp — AI Certification Prep', description: 'Practice questions, study notes and scenarios for Claude, GitHub and Microsoft AI certifications.' },
  { path: '/blog', changefreq: 'daily', priority: '0.9', title: 'Articles on building AI agents', description: 'Each article answers one question about building AI agents on Azure and beyond, with the short answer first.' },
  { path: '/blog/archive', changefreq: 'yearly', priority: '0.4', title: 'Earlier articles, 2016 to 2020', description: 'Earlier articles on Azure, DevOps, infrastructure as code and containers, kept at their original addresses.' },
  { path: '/hol-labs', changefreq: 'weekly', priority: '0.8', title: 'Hands-on AI labs', description: 'Guided labs on Microsoft Foundry and AI governance. Each one shows the time and the Azure cost before you start, and how to check and clean up at the end.' },
  { path: '/usecases', changefreq: 'weekly', priority: '0.8', title: 'Enterprise AI use cases', description: 'Worked designs for AI agents in real companies: the problem, the architecture, each step, who decides, and where it fails.' },
  { path: '/tools', changefreq: 'monthly', priority: '0.7', title: 'Tools for building AI agents', description: 'Small tools for building with language models. They run in your browser, and nothing you type is sent anywhere.' },
  ...toolGroups.flatMap((g) => g.tools).map((t) => ({ path: `/tools/${t.id}`, changefreq: 'monthly', priority: '0.6', title: t.title, description: t.description })),
  { path: '/docs', changefreq: 'monthly', priority: '0.6', title: docs.title, description: docs.lead },
  ...docs.docs.map((d) => ({ path: `/docs/${d.id}`, changefreq: 'monthly', priority: '0.4', title: d.title, description: d.text })),
  { path: '/contribute', changefreq: 'monthly', priority: '0.5', title: 'Contribute', description: 'Suggest an exam question, an article, a tool or a new exam for AaryaAI. You need a GitHub account.' },
  { path: '/maintainer', changefreq: 'monthly', priority: '0.6', title: 'Ajeet Chouksey, AI and Cloud Architect', description: 'Ajeet Chouksey writes AaryaAI: articles, agent designs and guided labs on Azure AI, agents and DevOps. Background, projects and how to get in touch.' },
  { path: '/home', changefreq: 'monthly', priority: '0.4', title: sections.title, description: sections.lead },
  { path: '/team', changefreq: 'monthly', priority: '0.5', title: 'One person and a team of agents', description: 'AaryaAI is made by Ajeet Chouksey with a team of AI agents. How a change gets onto the site, who does what, and who decides.' },
  { path: '/subscribe', changefreq: 'monthly', priority: '0.5', title: 'Subscribe', description: 'Leave your email or GitHub username to hear about new AaryaAI articles, labs and exam practice.' },
];

export function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * File for a page, relative to dist/. Slugs and ids come from content fetched over
 * the network, so anything that isn't a plain path of slugs is refused — a "../"
 * must never be able to write outside dist/.
 */
export function shellFile(route) {
  if (!/^[a-z0-9][a-z0-9-]*(\/[a-z0-9][a-z0-9-]*)*$/i.test(route)) {
    throw new Error(`shellFile: refusing unsafe page path ${JSON.stringify(route)}`);
  }
  return `${route}.html`;
}

/**
 * A copy of the built index.html with this page's own metadata.
 * Throws if the template no longer has a tag we need to rewrite — a silent miss
 * would leave the page describing itself as the home page.
 */
export function renderShell(template, { url, title, description, image = DEFAULT_IMAGE, type = 'article', noindex = false }) {
  let html = template;
  const set = (label, pattern, tag) => {
    if (!pattern.test(html)) throw new Error(`renderShell: index.html has no ${label} to rewrite for ${url}`);
    html = html.replace(pattern, () => tag); // function form: content may contain "$"
  };
  const meta = (attr, name, value) =>
    set(name, new RegExp(`<meta ${attr}="${name}"\\s+content="[^"]*"\\s*/?>`), `<meta ${attr}="${name}" content="${esc(value)}" />`);

  set('title', /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  meta('name', 'description', description);
  set('canonical', /<link rel="canonical"\s+href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${esc(url)}" />`);
  meta('property', 'og:url', url);
  meta('property', 'og:title', title);
  meta('property', 'og:description', description);
  meta('property', 'og:image', image);
  meta('property', 'og:type', type);
  meta('name', 'twitter:title', title);
  meta('name', 'twitter:description', description);
  meta('name', 'twitter:image', image);
  if (noindex) html = html.replace('</head>', () => '<meta name="robots" content="noindex, follow" />\n  </head>');
  return html;
}

/**
 * Split use cases into those with a full write-up and those that are only a title.
 * `caseFileIds` is the list of files in content/usecases/cases/. If that listing
 * came back empty (it is a network call), nothing is treated as unwritten: hiding
 * a finished page is worse than showing an unfinished one for one deploy.
 */
export function splitUseCases(intel, caseFileIds) {
  const featured = intel?.featuredUseCases ?? [];
  const featuredIds = new Set(featured.map((u) => u.id));
  const catalogOnly = (intel?.catalogUseCases ?? []).filter((u) => !featuredIds.has(u.id));
  if (caseFileIds.length === 0) return { written: [...featured, ...catalogOnly], unwritten: [] };
  const hasFile = new Set(caseFileIds);
  return {
    written: [...featured, ...catalogOnly.filter((u) => hasFile.has(u.id))],
    unwritten: catalogOnly.filter((u) => !hasFile.has(u.id)),
  };
}
