import { Fragment } from 'react';

/** Plain text in which `words like this` are code. Nothing else is read as formatting, so names such as <your-key> stay as written. */
export function Plain({ text }: { text: string }) {
  const parts = text.split('`');
  if (parts.length % 2 === 0) return text;
  return parts.map((part, i) => (i % 2 ? <code key={i}>{part}</code> : <Fragment key={i}>{part}</Fragment>));
}

export function PlainList({ items, ordered = false }: { items: string[]; ordered?: boolean }) {
  const List = ordered ? 'ol' : 'ul';
  return <List>{items.map((x, i) => <li key={i}><Plain text={x} /></li>)}</List>;
}
