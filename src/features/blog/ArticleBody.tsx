import { isValidElement, lazy, memo, Suspense, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { resolveContentUrl } from '@/lib/content-manifest';
import { rehypeArticle } from '@/lib/rehype-article';

const ArticleDiagram = lazy(() => import('./ArticleDiagram'));

const LONG = 26; // lines; anything longer starts folded

function CodeBlock({ children }: { children: ReactNode }) {
  const pre = useRef<HTMLPreElement>(null);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const code = isValidElement<{ children?: ReactNode; className?: string }>(children) ? children.props : null;
  const lines = String(code?.children ?? '').trimEnd().split('\n').length;
  const language = /language-(\w+)/.exec(code?.className ?? '')?.[1];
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
      <pre ref={pre} className="ab-code" data-folded={folded || undefined} tabIndex={0}>{children}</pre>
      {lines > LONG && <button type="button" className="ab-fold" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Show less' : `Show all ${lines} lines`}</button>}
    </div>
  );
}

function Picture({ src, alt }: { src?: string; alt?: string }) {
  const [gone, setGone] = useState(false);
  if (gone) return <span className="ab-gone">{alt ? `Picture no longer available: ${alt}` : 'This picture is no longer available.'}</span>;
  return <img src={src} alt={alt ?? ''} loading="lazy" onError={() => setGone(true)} />;
}

const asset = (src: unknown) => (typeof src === 'string' && src.startsWith('/content/') ? resolveContentUrl(src) : (src as string | undefined));

const components: Components = {
  pre({ children }) {
    const child = isValidElement<{ children?: ReactNode; className?: string }>(children) ? children.props : null;
    if (child?.className?.includes('language-mermaid')) {
      return <Suspense fallback={<p className="ab-wait">Drawing the diagram…</p>}><ArticleDiagram chart={String(child.children ?? '')} /></Suspense>;
    }
    return <CodeBlock>{children}</CodeBlock>;
  },
  img: ({ src, alt }) => <Picture src={asset(src)} alt={alt} />,
  a({ href, children, node }) {
    if (node?.properties && 'dataPicture' in node.properties) return <a className="ab-picture" href={asset(href)} target="_blank" rel="noopener" title="Open the full-size picture">{children}</a>;
    if (href?.startsWith('/') && !href.startsWith('//')) return <Link to={href}>{children}</Link>;
    return <a href={href}>{children}</a>;
  },
  table: ({ children }) => <div className="ab-table" tabIndex={0} role="group" aria-label="Table"><table>{children}</table></div>,
};

/** Memoised, so scrolling the page never draws the article again. */
export const ArticleBody = memo(function ArticleBody({ text }: { text: string }) {
  return <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, rehypeArticle]} components={components}>{text}</ReactMarkdown>;
});
