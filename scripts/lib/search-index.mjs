/**
 * search-index.mjs
 *
 * Everything the search over the whole site (/search) can find, written to
 * dist/site-search.json by generate-og-shells.mjs and matched in the browser by
 * src/lib/site-search.ts. The full text of the articles is in blog-search.json.
 */
import { articleText } from './article-text.mjs';

/** Every string inside a value, as plain words. Objects give only the keys asked for. */
export function plain(...values) {
  const strings = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
  return values.flatMap(strings).map(articleText).filter(Boolean).join(' ');
}

export const pageEntries = (sections) => sections.groups.flatMap((g) => g.pages)
  .map((p) => ({ kind: 'page', href: p.href, title: p.title, about: p.text }));

export const toolEntries = (groups) => groups.flatMap((g) => g.tools.map((t) => ({ kind: 'tool', href: `/tools/${t.id}`, title: t.title, about: t.description, tags: g.title })));

export const articleEntries = (posts) => posts.map((p) => ({
  kind: 'article', href: `/blog/${p.slug}`, title: p.title, about: p.shortAnswer ?? p.excerpt,
  tags: [p.question, ...(p.tags ?? [])].filter(Boolean).join(' '), date: p.date,
}));

export function examEntry(exam, taskStatements) {
  const code = exam.examCode ?? exam.shortTitle;
  const parts = [...(exam.domains ?? []), ...(exam.modules ?? [])];
  const tasks = (taskStatements?.domains ?? []).flatMap((d) => d.tasks ?? []);
  return {
    kind: 'exam', href: `/skillup/${exam.id}`, title: exam.title.includes(code) ? exam.title : `${code}: ${exam.title}`,
    about: exam.description ?? '', tags: [exam.id, exam.shortTitle, exam.provider, ...parts.map((p) => p.title)].filter(Boolean).join('. '),
    text: plain(...parts.flatMap((m) => (m.lessons ?? []).map((l) => `${l.title}.`)), ...tasks.flatMap((t) => [t.title, t.knowledge, t.skills].flat().filter(Boolean).map((x) => `${x}.`))),
  };
}

export const useCaseEntry = (c, about) => ({
  kind: 'usecase', href: `/usecases/${c.id}`, title: c.title, about,
  text: plain(c.solution, c.whoItsFor, c.workflowSteps, c.keyInsights, c.architectureNotes,
    (c.techStack ?? []).flatMap((t) => [t.category, t.tools]), (c.failureModes ?? []).flatMap((f) => [f.mode, f.mitigation]),
    c.scalingConsiderations, (c.integrations ?? []).flatMap((i) => [i.system, i.note])),
});

export const labEntry = (summary, lab) => ({
  kind: 'lab', href: `/hol-labs/${summary.id}`, title: summary.title, about: summary.tagline,
  text: plain(lab?.problemStatement, lab?.approachRationale, lab?.learningObjectives, lab?.prerequisites,
    (lab?.steps ?? []).flatMap((s) => [s.title, s.instructions, s.code?.snippet, s.expectedResult, s.whyItMatters]), lab?.validationChecklist, lab?.cleanup),
});
