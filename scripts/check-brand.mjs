/**
 * check-brand.mjs: the rules of the AaryaAI brand rulebook a script can check.
 * Rulebook: https://github.com/ajeetchouksey/ajch_brand/blob/main/docs/BRAND.md
 *
 *   npm run check:brand              every file of the site
 *   npm run check:brand -- <files>   only these files
 *
 * Every file under src/ is checked unless it is in OLD_LOOK, so a new page is covered from the start.
 * When a line breaks a rule on purpose, put "brand-ok: <reason>" on it or on the line above.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(import.meta.url), '../..');

/** Pages and parts still on the earlier dark look. Only the wording rules apply to them. Take a line out when a page moves; never add one. */
export const OLD_LOOK = [
  'src/index.css',
  'src/app/',
  'src/components/',
  'src/features/analytics/',
  'src/features/docs/',
  'src/features/home/',
  'src/features/profile/pages/Profile.tsx',
  'src/features/roleprep/',
  'src/pages/AuthCallback.tsx',
  'src/pages/Docs.tsx',
];

/** Files that can't use the brand's CSS variables. The wording rules apply to them too. */
const PLAIN_VALUES = [
  'index.html', 'scripts/lib/', // read before, or without, the stylesheet
  'src/lib/',                   // colours for the earlier look, and a drawn avatar
];

const COLOUR = /(?<![\w&])#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b(?![\w-])|\b(?:rgba?|hsla?)\(/i;
const isStyle = (file) => file.endsWith('.css');

/** `wording` rules also apply to the earlier look. A test gets the line and the file, and returns true for a problem. */
export const RULES = [
  { id: 'name', wording: true, test: (l) => /Aarya\s*(?:—|–|-|&mdash;)\s*My AI Learning Hub/i.test(l), fix: 'The name is AaryaAI, or "AaryaAI by Ajeet Chouksey".' },
  { id: 'free', wording: true, test: (l) => /\bfree (?:forever|for ever|exam|course|practice|lab|tool|resource|account)|\b(?:for|100%|completely|always|totally) free\b(?![ -]tier)/i.test(l), fix: 'Don’t call the site "free". Say what people can do there.' },
  { id: 'colour', test: (l, f) => !isStyle(f) && COLOUR.test(l), fix: 'Use a colour from @aaryaai/brand, such as var(--aa-ink) or var(--aa-main).' },
  { id: 'effect', test: (l) => /\b(?:linear|radial|conic)-gradient\(|\bbg-(?:gradient|linear|radial)-|\bbackdrop-(?:blur|filter)|\bglass-(?:card|edge)\b|\bdrop-shadow-|\btext-shadow\b/.test(l), fix: 'No gradients, glass or glow. Use a plain ground, such as var(--aa-soft).' },
  { id: 'small-text', test: (l) => [...l.matchAll(/(?:text-\[|font-size:\s*|font:[^;]*?\s)(\d+(?:\.\d+)?)px/g)].some((m) => Number(m[1]) < 14), fix: 'Captions are at least 14px, and text is at least 16px.' },
  { id: 'capitals', test: (l, f) => isStyle(f) ? /text-transform:\s*uppercase/.test(l) : /["'`\s]uppercase["'`\s]/.test(l), fix: 'Write labels in normal case.' },
  { id: 'gold', test: (l, f) => !isStyle(f) && /--aa-gold/.test(l), fix: 'Gold only means "a person decides" or "a date matters". Use the class ab-person or ab-date.' },
];

/** All problems in one file. Comment lines and lines marked brand-ok are skipped. */
export function checkText(file, text) {
  const old = [...OLD_LOOK, ...PLAIN_VALUES].some((p) => file.startsWith(p));
  const lines = text.split(/\r?\n/);
  return lines.flatMap((line, i) => {
    if (/^\s*(?:\/\/|\/?\*|\{\/\*)/.test(line) || /brand-ok: \S/.test(line) || /brand-ok: \S/.test(lines[i - 1] ?? '')) return [];
    return RULES.filter((r) => (r.wording || !old) && r.test(line, file)).map((r) => ({ file, line: i + 1, rule: r.id, fix: r.fix, text: line.trim().slice(0, 120) }));
  });
}

const CHECKED = /^(?:src\/.*\.(?:tsx?|css|json)|index\.html|scripts\/lib\/page-(?:meta|body)\.mjs)$/;
const SKIPPED = /\.test\.tsx?$|^src\/test\//;

function siteFiles() {
  const src = readdirSync(resolve(ROOT, 'src'), { recursive: true }).map((f) => `src/${f.replaceAll('\\', '/')}`);
  return [...src, 'index.html', 'scripts/lib/page-meta.mjs', 'scripts/lib/page-body.mjs'];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const asked = process.argv.slice(2).map((f) => relative(ROOT, resolve(f)).replaceAll('\\', '/'));
  const files = (asked.length ? asked : siteFiles()).filter((f) => CHECKED.test(f) && !SKIPPED.test(f) && existsSync(resolve(ROOT, f)));
  const problems = files.flatMap((f) => checkText(f, readFileSync(resolve(ROOT, f), 'utf-8')));
  for (const p of problems) console.error(`${p.file}:${p.line}  ${p.rule}: ${p.fix}\n    ${p.text}`);
  if (problems.length) {
    console.error(`\n${problems.length} brand problem(s) in ${new Set(problems.map((p) => p.file)).size} file(s). To keep a line on purpose, add "brand-ok: <reason>".`);
    process.exit(1);
  }
  console.log(`Brand check passed: ${files.length} files.`);
}
