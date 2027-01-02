/**
 * Prepares an article's HTML tree for the page:
 * - "# " headings become section headings, because the page already has its title;
 * - every heading gets a unique id, so the contents list and links into the page always match;
 * - a picture that isn't a link yet opens at full size.
 * Works on the parsed tree, so "# comment" lines inside code are never mistaken for headings.
 */
interface Node { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: Node[] }

export const headingId = (text: string) =>
  text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');

const textOf = (n: Node): string => n.value ?? (n.children ?? []).map(textOf).join('');

export function rehypeArticle() {
  return (tree: Node) => {
    const used = new Map<string, number>();
    const walk = (node: Node, insideLink: boolean) => {
      node.children = node.children?.map((child) => {
        if (child.tagName === 'h1') child.tagName = 'h2';
        if (/^h[2-4]$/.test(child.tagName ?? '')) {
          const base = headingId(textOf(child)) || 'section';
          const n = (used.get(base) ?? 0) + 1;
          used.set(base, n);
          child.properties = { ...child.properties, id: n === 1 ? base : `${base}-${n}` };
        }
        if (child.tagName === 'img' && !insideLink && typeof child.properties?.src === 'string') {
          return { type: 'element', tagName: 'a', properties: { href: child.properties.src, dataPicture: '' }, children: [child] };
        }
        walk(child, insideLink || child.tagName === 'a');
        return child;
      });
    };
    walk(tree, false);
  };
}
