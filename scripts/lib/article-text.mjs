/**
 * article-text.mjs
 *
 * The plain words of an article, for the blog search (dist/blog-search.json, read by
 * src/features/blog/useArticles.ts). Diagrams and markup are left out; code stays,
 * because people search for command names.
 */
export function articleText(md) {
  return md
    .replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n*/, '')
    .replace(/^([ \t]*)```mermaid[\s\S]*?^\1```/gm, ' ')
    .replace(/^[ \t]*```.*$/gm, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    // Real tags only, so placeholders such as <resource-group> in commands stay searchable.
    .replace(/<\/?(?:a|b|br|code|details|div|em|figure|figcaption|h\d|hr|i|img|li|mark|ol|p|span|strong|sub|summary|sup|table|tbody|td|th|thead|tr|u|ul)\b[^>]*>/gi, ' ')
    .replace(/^#+\s+|^\s*>\s?|^\s*[-*]\s+|\*\*|`/gm, '')
    .replace(/^\s*\|?[\s:|-]+\|?\s*$/gm, ' ')
    .replace(/\s*\|\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
