import { isValidElement, lazy, memo, Suspense, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { CodeBox } from '@/features/site/CodeBox';
import { resolveContentUrl } from '@/lib/content-manifest';
import { rehypeArticle } from '@/lib/rehype-article';

const ArticleDiagram = lazy(() => import('@/features/site/Diagram'));

function CodeBlock({ children }: { children: ReactNode }) {
  const code = isValidElement<{ children?: ReactNode; className?: string }>(children) ? children.props : null;
  return <CodeBox language={/language-(\w+)/.exec(code?.className ?? '')?.[1]} text={String(code?.children ?? '')}>{children}</CodeBox>;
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
