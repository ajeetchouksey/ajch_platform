/**
 * page-body.mjs
 *
 * The readable text of a content page (article, use case, lab, or a list of them),
 * written into its HTML at build time by generate-og-shells.mjs. Search engines and
 * AI assistants that don't run JavaScript read this; people see it until the app has
 * drawn the same page (src/lib/static-page.ts then removes it).
 *
 * Keep it the same content the app shows. Never put anything here a visitor doesn't get.
 */
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AUTHOR } from './page-meta.mjs';

export const STATIC_PAGE_ID = 'static-page';
const ROOT = '<div id="root"></div>';

// Inline, because it must work before (or without) the app's stylesheet.
const CSS = `#${STATIC_PAGE_ID}{position:fixed;inset:0;z-index:9999;overflow:auto;background:#0e1a2d;color:#e2e8f0;font:17px/1.65 Barlow,system-ui,sans-serif}`
  + `#${STATIC_PAGE_ID}>*{max-width:46rem;margin-inline:auto;padding-inline:1.25rem}`
  + `#${STATIC_PAGE_ID} nav{padding-block:1rem;display:flex;gap:1.25rem;flex-wrap:wrap}`
  + `#${STATIC_PAGE_ID} main{padding-bottom:4rem}`
  + `#${STATIC_PAGE_ID} h1{font-size:2rem;line-height:1.2;font-weight:700;margin:1rem 0}`
  + `#${STATIC_PAGE_ID} h2,#${STATIC_PAGE_ID} h3{font-size:1.3rem;font-weight:700;margin:2rem 0 .5rem}`
  + `#${STATIC_PAGE_ID} p,#${STATIC_PAGE_ID} li{margin:.6rem 0}`
  + `#${STATIC_PAGE_ID} ul,#${STATIC_PAGE_ID} ol{padding-left:1.4rem;list-style:revert}`
  + `#${STATIC_PAGE_ID} a{color:#a99bff}`
  + `#${STATIC_PAGE_ID} img{max-width:100%;height:auto}`
  + `#${STATIC_PAGE_ID} pre{overflow:auto;padding:1rem;background:#020617;border-radius:.5rem;font-size:.85rem}`
  + `#${STATIC_PAGE_ID} table{display:block;overflow:auto}#${STATIC_PAGE_ID} td,#${STATIC_PAGE_ID} th{padding:.35rem .7rem;border:1px solid #334155}`;

// The new pages are light or dark with the visitor's setting, so their text looks like the page that replaces it.
// Links are indigo, and pink on articles.
const pageCss = (articles) => `#${STATIC_PAGE_ID}{color-scheme:light dark;background:light-dark(#fff,#0c0f1c);color:light-dark(#11152f,#f2f4fb);font:18px/1.7 "Instrument Sans",system-ui,sans-serif}`
  + `#${STATIC_PAGE_ID} h1{font-size:2.4rem;line-height:1.08;font-weight:600;letter-spacing:-.035em}`
  + `#${STATIC_PAGE_ID} a{color:${articles ? 'light-dark(#9f005f,#f7a4c6)' : 'light-dark(#4c3fbd,#b6baff)'}}`
  + `#${STATIC_PAGE_ID} pre{background:#11152f;color:#eef0f8;border-radius:18px}`
  + `#${STATIC_PAGE_ID} td,#${STATIC_PAGE_ID} th{border-color:light-dark(#dde1eb,#2a3047)}`;

/** Puts the page text next to the empty app root. `look` is 'articles', 'site' (the other new pages) or nothing (old dark pages). Throws if the template changed, so a page can't silently ship empty. */
export function addPageBody(html, body, { look } = {}) {
  if (!html.includes(ROOT)) throw new Error('addPageBody: no empty #root in dist/index.html');
  const markup = renderToStaticMarkup(h('div', { id: STATIC_PAGE_ID },
    h('nav', { 'aria-label': 'Sections' }, [['/', 'AaryaAI'], ['/blog', 'Articles'], ['/usecases', 'Use cases'], ['/hol-labs', 'Labs'], ['/skillup', 'Exams'], ['/tools', 'Tools']]
      .map(([href, label]) => h('a', { key: href, href }, label))),
    h('main', null, body)));
  return html.replace(ROOT, () => `${ROOT}\n    <style>${CSS}${look ? pageCss(look === 'articles') : ''}</style>\n    ${markup}`);
}

/** Markdown as the app shows it, minus raw HTML and diagrams (which need JavaScript to draw). */
function markdown(text, contentUrl = (p) => p) {
  return h(Markdown, {
    remarkPlugins: [remarkGfm],
    skipHtml: true,
    components: {
      h1: ({ children }) => h('h2', null, children),
      img: ({ src, alt }) => h('img', { src: contentUrl(src), alt: alt ?? '', loading: 'lazy' }),
      pre: ({ node, children }) => (node?.children?.[0]?.properties?.className ?? []).includes('language-mermaid') ? null : h('pre', null, children),
    },
  }, text);
}

const section = (title, ...children) => children.some((c) => (Array.isArray(c) ? c.length : c)) && h('section', { key: title }, h('h2', null, title), ...children);
const list = (items = [], ordered = false) => items.length > 0 && h(ordered ? 'ol' : 'ul', null, items.map((x, i) => h('li', { key: i }, x)));
const para = (text) => text && h('p', null, text);

export function articleBody(post, md, contentUrl) {
  return [
    h('h1', { key: 'h' }, post.title),
    h('p', { key: 'by' }, 'By ', post.author === AUTHOR.name ? h('a', { href: '/maintainer', rel: 'author' }, post.author) : post.author, ' · ', h('time', { dateTime: post.date }, post.date),
      post.updated && post.updated !== post.date ? [' · updated ', h('time', { key: 'u', dateTime: post.updated }, post.updated)] : null),
    post.question && post.shortAnswer && section(post.question, para(post.shortAnswer)),
    h('article', { key: 'a' }, markdown(md.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n*/, ''), contentUrl)),
  ];
}

export function useCaseBody(c) {
  return [
    h('h1', { key: 'h' }, c.title),
    section('The problem', para(c.problem)),
    section('The solution', para(c.solution)),
    section('Who it is for', para(c.whoItsFor)),
    section('Workflow', list(c.workflowSteps, true)),
    section('Key insight', para(c.keyInsights)),
    section('Architecture notes', para(c.architectureNotes)),
    section('Technology', list((c.techStack ?? []).map((t) => `${t.category}: ${(t.tools ?? []).join(', ')}`))),
    section('Where it fails', list((c.failureModes ?? []).map((f) => `${f.mode}. ${f.mitigation}`))),
    section('Scaling', list(c.scalingConsiderations)),
    section('Integrations', list((c.integrations ?? []).map((i) => [i.system, i.type && ` (${i.type})`, i.note && `: ${i.note}`].filter(Boolean).join('')))),
    section('Related use cases', list((c.relatedUseCases ?? []).map((r) => h('a', { href: `/usecases/${r.id}` }, r.label)))),
  ];
}

export function labBody(lab) {
  return [
    h('h1', { key: 'h' }, lab.title),
    h('p', { key: 't' }, lab.tagline),
    section('The problem', para(lab.problemStatement)),
    section('Why this approach', para(lab.approachRationale)),
    section('What you will learn', list(lab.learningObjectives)),
    section('Before you start', list(lab.prerequisites)),
    section('Steps', ...(lab.steps ?? []).map((s) => h('div', { key: s.order },
      h('h3', null, `${s.order}. ${s.title}`), markdown(s.instructions),
      s.code && h('pre', null, h('code', null, s.code.snippet)),
      s.expectedResult && h('div', null, h('strong', null, 'Expected result'), markdown(s.expectedResult)),
      s.whyItMatters && h('div', null, h('strong', null, 'Why it matters'), markdown(s.whyItMatters))))),
    section('Check your work', list(lab.validationChecklist)),
    section('Clean up', list(lab.cleanup)),
    section('Related', list((lab.relatedBlogPosts ?? []).map((r) => h('a', { href: `/blog/${r.slug}` }, r.why))),
      list((lab.relatedUseCases ?? []).map((r) => h('a', { href: `/usecases/${r.id}` }, r.why)))),
  ];
}

export function authorBody(m) {
  return [
    h('h1', { key: 'h' }, m.name),
    h('p', { key: 't' }, `${m.title}, ${m.location}`),
    h('p', { key: 'b' }, m.bio),
    section('Find me', list(m.links.map((l) => h('a', { href: l.url, rel: 'me' }, l.label)))),
    section('Current focus', list(m.focusAreas)),
    section('Projects', list(m.featuredProjects.map((p) => [h('a', { key: 'a', href: p.url }, p.name), `: ${p.description}`]))),
    section('Certifications', list(m.certifications.map((c) => `${c.title}, ${c.issuer}, ${c.year}`))),
  ];
}

/** A list page: every item is a link, so crawlers can reach all of them. */
export function listBody(title, intro, items) {
  return [
    h('h1', { key: 'h' }, title),
    h('p', { key: 'i' }, intro),
    ...items.map((x) => h('section', { key: x.href }, h('h2', null, h('a', { href: x.href }, x.title)), para(x.text))),
  ];
}
