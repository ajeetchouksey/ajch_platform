/**
 * content-sources.mjs
 *
 * Shared build-time content loaders for the scripts that write pages, the
 * sitemap and the content figures. A promoted vertical is read from a checkout
 * of its own repo at the commit pinned in content-manifest.json; any other from
 * public/content/{vertical}. The app reads the same commit in the browser
 * (src/lib/content-manifest.ts).
 *
 * A git checkout, not single downloads: git checks every file against the
 * pinned commit, so nothing the build writes comes straight from the network.
 */

import { execFileSync } from 'child_process';
import { readFileSync, existsSync, readdirSync, renameSync, rmSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..', '..');
const contentDir = join(root, 'public', 'content');
const manifestPath = join(root, 'content-manifest.json');
const checkouts = join(root, '.content');

const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf-8')) : {};

const GITHUB_REPO_PATTERN = /^[\w.-]+\/[\w.-]+$/;
const SHA_PATTERN = /^[0-9a-f]{7,40}$/i;
const CDN = 'https://cdn.jsdelivr.net/gh';

/** The manifest entry of a promoted vertical, or undefined. Throws if the entry isn't a plain repo and commit. */
export function promoted(vertical, entries = manifest) {
  const entry = entries[vertical];
  if (!entry?.repo || !entry?.sha) return undefined;
  if (!GITHUB_REPO_PATTERN.test(entry.repo)) throw new Error(`content-manifest.json: invalid repo for "${vertical}": ${JSON.stringify(entry.repo)}`);
  if (!SHA_PATTERN.test(entry.sha)) throw new Error(`content-manifest.json: invalid sha for "${vertical}": ${JSON.stringify(entry.sha)}`);
  return entry;
}

const folders = new Map();

/** Folder that holds a vertical's `content/` directory. Checks the pinned commit out the first time it's needed. */
function folderOf(vertical) {
  if (folders.has(vertical)) return folders.get(vertical);
  const entry = promoted(vertical);
  let dir = join(root, 'public');
  if (entry) {
    dir = join(checkouts, `${vertical}-${entry.sha}`);
    const git = (...args) => execFileSync('git', args, { stdio: ['ignore', 'pipe', 'inherit'] });
    if (!existsSync(dir)) {
      const part = `${dir}.part`; // renamed once complete, so an interrupted checkout is never used
      rmSync(part, { recursive: true, force: true });
      git('clone', '--quiet', '--filter=blob:none', '--no-checkout', `https://github.com/${entry.repo}.git`, part);
      git('-C', part, 'checkout', '--quiet', '--detach', entry.sha);
      renameSync(part, dir);
    }
  }
  folders.set(vertical, dir);
  return dir;
}

/** One file of a vertical, or null if it isn't there. `path` starts with "content/". */
function readText(vertical, path) {
  if (!/^content\/[\w./-]+$/.test(path) || path.includes('..')) throw new Error(`content-sources: unsafe path ${JSON.stringify(path)}`);
  const file = join(folderOf(vertical), path);
  return existsSync(file) ? readFileSync(file, 'utf-8') : null;
}

function readJson(vertical, path) {
  const text = readText(vertical, path);
  return text === null ? null : JSON.parse(text);
}

/** For files no page may ship without. A promoted vertical must have them; a fresh local checkout may not. */
function readNeededJson(vertical, path) {
  const data = readJson(vertical, path);
  if (data === null && promoted(vertical)) throw new Error(`content-sources: ${vertical} has no ${path} at ${promoted(vertical).sha}`);
  return data;
}

export async function loadBlogIndex() {
  return readNeededJson('blog', 'content/blog/index.json');
}

/** Address of a file the blog's markdown refers to ("/content/blog/images/x.png"), pinned like the rest of the vertical. */
export function blogAssetUrl(path) {
  const blog = promoted('blog');
  return path?.startsWith('/content/blog/') && blog ? `${CDN}/${blog.repo}@${blog.sha}${path}` : path;
}

// One post's markdown. Throws when it's missing: a page must not ship without its text.
export async function loadBlogPostText(slug) {
  const text = readText('blog', `content/blog/posts/${slug}.md`);
  if (text === null) throw new Error(`loadBlogPostText: no article ${JSON.stringify(slug)}`);
  return text;
}

export async function loadSkillupCatalog() {
  return readNeededJson('skillup', 'content/skillup/catalog.json');
}

// One question file, by the path in the exam's questionFiles[].
export async function loadSkillupQuestionFile(relativePath) {
  return readNeededJson('skillup', relativePath);
}

// One note as markdown, by the path in a domain's or lesson's notesFile. Null if it was renamed or removed.
export async function loadSkillupNoteFile(relativePath) {
  return readText('skillup', relativePath);
}

// interviews/index.json — not yet a promoted vertical, always local.
export async function loadRolePrepIndex() {
  const localPath = join(contentDir, 'interviews', 'index.json');
  if (!existsSync(localPath)) return null;
  return JSON.parse(readFileSync(localPath, 'utf-8'));
}

// interviews/bank/questions.json — the actual tagged question items (index.json
// above is just the role-pack index). Not yet a promoted vertical, always local.
export async function loadRolePrepBank() {
  const localPath = join(contentDir, 'interviews', 'bank', 'questions.json');
  if (!existsSync(localPath)) return null;
  return JSON.parse(readFileSync(localPath, 'utf-8'));
}

// Role Prep is its own app (ajch_role_prep, served at roleprep.aaryaai.dev).
// Its live sub-topics and their taxonomy concepts are read from the deployed app,
// so related lists elsewhere on aaryaai.dev link to real practice pages.
export const ROLEPREP_ORIGIN = 'https://roleprep.aaryaai.dev';
export async function loadRolePrepSubtopics(origin = ROLEPREP_ORIGIN) {
  const get = async (path) => {
    const res = await fetch(origin + path);
    if (!res.ok) throw new Error(`${origin}${path}: HTTP ${res.status}`);
    return res.json();
  };
  const catalog = await get('/content/roleprep/catalog.json');
  const subtopics = [];
  for (const t of catalog.topics.filter((x) => x.live > 0)) {
    const topic = await get(`/content/roleprep/topics/${t.id}/index.json`);
    for (const s of topic.subtopics.filter((x) => x.status === 'live')) {
      const sub = await get(`/content/roleprep/topics/${t.id}/${s.id}.json`);
      subtopics.push({
        topicId: t.id, id: s.id, title: sub.title, updatedAt: sub.updatedAt,
        taxonomyIds: [...new Set([...(sub.taxonomyIds ?? []), ...(topic.taxonomyIds ?? [])])],
        url: `${origin}/topics/${t.id}/${s.id}`,
      });
    }
  }
  return subtopics;
}

export async function loadUsecasesSourceIntel() {
  return readNeededJson('usecases', 'content/usecases/_source-intel.json');
}

// usecases/index.json carries the canonical patterns[] catalog ({id, label, count}), already taxonomy-shaped.
export async function loadUsecasesIndex() {
  return readNeededJson('usecases', 'content/usecases/index.json');
}

// Every case file there is. _source-intel.json's summaries can miss one, and it would then be invisible
// (ajch_food_for_thoughts#40).
export async function listUsecasesCaseFileIds() {
  const dir = join(folderOf('usecases'), 'content', 'usecases', 'cases');
  return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -'.json'.length)) : [];
}

// One case, or null if it's missing or can't be read: the caller then skips that one.
export async function loadUsecaseCaseFile(id) {
  try {
    return readJson('usecases', `content/usecases/cases/${id}.json`);
  } catch {
    return null;
  }
}

export async function loadHolLabsIndex() {
  return readNeededJson('hol-labs', 'content/hol-labs/index.json');
}

// The full lab. index.json has only the summary.
export async function loadHolLabFile(id) {
  return readNeededJson('hol-labs', `content/hol-labs/labs/${id}.json`);
}
