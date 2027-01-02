/** Word matching shared by the article search (/blog) and the search over the whole site (/search). */

/** Left out of a question such as "what is a token", unless nothing else is left. */
const SMALL_WORDS = new Set('a an and are as at be between by can choose do does for from how i in is it my need of on or should the to was vs what when where which who why will with you your'.split(' '));

/** Search words. */
export function searchTerms(query: string): string[] {
  const all = query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const telling = all.filter((w) => !SMALL_WORDS.has(w));
  return [...new Set(telling.length ? telling : all)];
}

/**
 * Finds a term at the start of a word, so "rag" doesn't find "storage". A plural also finds
 * its singular, as a whole word only, so "docs" finds "doc" and not "Docker".
 */
export function termPattern(terms: string[], flags = 'giu'): RegExp | null {
  if (!terms.length) return null;
  const list = [...terms].sort((a, b) => b.length - a.length).flatMap((term) => {
    const t = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return [`${t}[\\p{L}\\p{N}]*`, ...(t.length > 3 && /[^s]s$/.test(t) ? [`${t.slice(0, -1)}(?![\\p{L}\\p{N}])`] : [])];
  });
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${list.join('|')})`, flags);
}

function snippetFor(text: string, terms: string[]): string | null {
  const at = text.search(termPattern(terms)!);
  if (at < 0) return null;
  const from = at < 70 ? 0 : text.indexOf(' ', at - 70) + 1;
  const to = at + 130 >= text.length ? text.length : text.lastIndexOf(' ', at + 130);
  return `${from ? '… ' : ''}${text.slice(from, to)}${to < text.length ? ' …' : ''}`;
}

export interface Fields { title: string; tags?: string; about: string; text?: string }

/** At least `needed` of the words must appear, by default all of them; the title counts most. The snippet is set when only the full text has the words. */
export function matchFields({ title, tags = '', about, text = '' }: Fields, terms: string[], needed = terms.length): { score: number; snippet: string | null } | null {
  if (!terms.length) return null;
  let score = 0;
  let onlyInText = true;
  let missing = 0;
  for (const term of terms) {
    const pattern = termPattern([term], 'iu')!;
    const s = (pattern.test(title) ? 8 : 0) + (pattern.test(tags) ? 4 : 0) + (pattern.test(about) ? 3 : 0);
    if (s) onlyInText = false;
    const total = s + (pattern.test(text) ? 1 : 0);
    if (!total && terms.length - ++missing < needed) return null;
    score += total;
  }
  return { score, snippet: onlyInText ? snippetFor(text, terms) : null };
}
