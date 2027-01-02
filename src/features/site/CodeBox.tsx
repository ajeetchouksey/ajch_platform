import { useRef, useState, type ReactNode } from 'react';

const LONG = 26; // lines; anything longer starts folded

/** Code with a copy button. `text` is used for the line count and, without children, as the code itself. */
export function CodeBox({ language, text, children }: { language?: string; text: string; children?: ReactNode }) {
  const pre = useRef<HTMLPreElement>(null);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const lines = text.trimEnd().split('\n').length;
  const folded = lines > LONG && !open;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pre.current?.innerText ?? '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* copying is blocked: the text can still be selected */ }
  };
  return (
    <div className="ab-codebox">
      <div className="ab-codebar"><span>{language && language !== 'text' ? language.toLowerCase() : 'code'}</span><button type="button" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button></div>
      <pre ref={pre} className="ab-code" data-folded={folded || undefined} tabIndex={0}>{children ?? <code>{text}</code>}</pre>
      {lines > LONG && <button type="button" className="ab-fold" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Show less' : `Show all ${lines} lines`}</button>}
    </div>
  );
}
