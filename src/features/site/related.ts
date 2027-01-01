import type { RelationshipEdge } from '@/lib/relationships';
import { TYPE_LABEL } from '@/lib/content-types';

export interface RelatedItem { title: string; text?: string; note?: string; href: string }

/** "ab731" as people write it: AB-731. */
export const examCode = (id: string) => id.toUpperCase().replace(/^([A-Z]+)(\d+)$/, '$1-$2');

/** Links chosen by hand first, then computed ones that don't repeat them. */
export function mergeRelated(chosen: RelatedItem[], computed: RelationshipEdge[]): RelatedItem[] {
  const items = [...chosen];
  for (const edge of computed) {
    // An exam the page already points to is the same destination under its older address.
    const exam = /^\/(?:exams|skillup)\/([^/]+)/.exec(edge.url)?.[1];
    const href = exam ? `/skillup/${exam}` : edge.url;
    if (!items.some((i) => i.href === href)) items.push({ title: edge.title, text: edge.why ?? TYPE_LABEL[edge.type], href });
  }
  return items;
}
