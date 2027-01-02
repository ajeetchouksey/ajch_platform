/** Marks the search words without ever treating article text as HTML. */
export function Marked({ text, pattern }: { text: string; pattern: RegExp | null }) {
  if (!pattern) return <>{text}</>;
  const parts: React.ReactNode[] = [];
  let at = 0;
  for (const m of text.matchAll(pattern)) {
    parts.push(text.slice(at, m.index), <mark key={m.index}>{m[0]}</mark>);
    at = m.index + m[0].length;
  }
  return <>{parts}{text.slice(at)}</>;
}
