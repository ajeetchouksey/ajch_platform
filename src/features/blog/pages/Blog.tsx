import { useEffect, useMemo } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Art, Rows, Section, Strip } from '@aaryaai/brand/ui';
import { articleDate, groupByTopic, minutes, readSlugs, splitArticles } from '@/lib/articles';
import { searchArticles, searchTerms, termPattern } from '@/lib/article-search';
import { useMeta } from '@/lib/useMeta';
import type { BlogManifest, BlogPostMeta } from '@/types/content';
import { BlogMessage, BlogShell } from '../BlogShell';
import { useArticles, useArticleTexts } from '../useArticles';

function Meta({ post, read }: { post: BlogPostMeta; read: boolean }) {
  return (
    <p className="ab-meta">
      <time dateTime={post.date}>{articleDate(post.date)}</time><span>{minutes(post.readingTime)}</span>{read && <span className="ab-read">Read</span>}
    </p>
  );
}

function Row({ post, read }: { post: BlogPostMeta; read: boolean }) {
  return (
    <li className="ab-row">
      <Art name={post.slug} className="aa-light ab-thumb" />
      <div>
        <h3><Link to={`/blog/${post.slug}`}>{post.title}</Link></h3>
        <p>{post.shortAnswer ?? post.excerpt}</p>
        <Meta post={post} read={read} />
      </div>
    </li>
  );
}

function Lead({ post }: { post: BlogPostMeta }) {
  return (
    <article className="aa-ground ab-lead">
      <div>
        <p className="ab-lead-kicker">Newest, {articleDate(post.date)}</p>
        <h2><Link to={`/blog/${post.slug}`}>{post.title}</Link></h2>
        <p>{post.shortAnswer ?? post.excerpt}</p>
        <span className="aa-btn aa-btn-white" aria-hidden="true">Read it, {minutes(post.readingTime)}</span>
      </div>
      <Art name={post.slug} className="ab-lead-art" />
    </article>
  );
}

/** Marks the search words without ever treating article text as HTML. */
function Marked({ text, pattern }: { text: string; pattern: RegExp | null }) {
  if (!pattern) return <>{text}</>;
  const parts: React.ReactNode[] = [];
  let at = 0;
  for (const m of text.matchAll(pattern)) {
    parts.push(text.slice(at, m.index), <mark key={m.index}>{m[0]}</mark>);
    at = m.index + m[0].length;
  }
  return <>{parts}{text.slice(at)}</>;
}

function Results({ manifest, query, read }: { manifest: BlogManifest; query: string; read: Set<string> }) {
  const texts = useArticleTexts(true);
  const hits = useMemo(() => searchArticles(manifest.posts, texts, query), [manifest, texts, query]);
  const pattern = termPattern(searchTerms(query));
  return (
    <section className="aa-wrap ab-results" aria-label="Search results">
      <p className="ab-count" role="status">
        {hits.length === 0 ? `Nothing found for “${query.trim()}”. Try fewer or shorter words.` : `${hits.length} ${hits.length === 1 ? 'article' : 'articles'} for “${query.trim()}”`}
      </p>
      <ul>
        {hits.map(({ post, snippet }) => (
          <li key={post.slug} className="ab-hit">
            <h2><Link to={`/blog/${post.slug}`}><Marked text={post.title} pattern={pattern} /></Link></h2>
            <p><Marked text={snippet ?? post.shortAnswer ?? post.excerpt} pattern={pattern} /></p>
            <Meta post={post} read={read.has(post.slug)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Topics({ manifest, read }: { manifest: BlogManifest; read: Set<string> }) {
  const { recent, archive } = splitArticles(manifest.posts);
  const { hash } = useLocation();
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);
  if (!recent.length) return null;
  return (
    <>
      <div className="aa-wrap"><Lead post={recent[0]} /></div>
      <div className="aa-wrap ab-topics">
        {groupByTopic(recent.slice(1), manifest.topics).map((g) => (
          <section key={g.id} id={g.id} className="ab-topic" aria-labelledby={`${g.id}-title`}>
            <div><h2 id={`${g.id}-title`}>{g.title}</h2>{g.intro && <p>{g.intro}</p>}</div>
            <ul>{g.posts.map((p) => <Row key={p.slug} post={p} read={read.has(p.slug)} />)}</ul>
          </section>
        ))}
      </div>
      {archive.length > 0 && (
        <Strip lead={`${archive.at(-1)!.date.slice(0, 4)} to ${archive[0].date.slice(0, 4)}`} href="/blog/archive">
          {archive.length} earlier articles on Azure, DevOps and containers
        </Strip>
      )}
      <Section title="Know a better answer?" split>
        <Rows items={[
          { title: 'Ask a question or correct something', text: 'In the open, on GitHub Discussions.', href: 'https://github.com/ajeetchouksey/ajch_platform/discussions' },
          { title: 'Write an article with us', text: 'Agree the idea first, then write it.', href: '/contribute' },
        ]} />
      </Section>
    </>
  );
}

export default function Blog() {
  const { manifest, failed } = useArticles();
  const [params, setParams] = useSearchParams();
  // ?tag= is how older links to this page filtered it.
  const query = params.get('q') ?? params.get('tag') ?? '';
  const read = useMemo(() => readSlugs(), []);

  useMeta({
    title: 'Articles on building AI agents',
    description: 'Each article answers one question about building AI agents on Azure and beyond, with the short answer first.',
  });

  const search = (q: string) => setParams(q ? { q } : {}, { replace: true, preventScrollReset: true });

  return (
    <BlogShell>
      {!manifest ? (
        <BlogMessage>{failed ? 'The articles didn’t load. Check your connection and reload the page.' : 'Loading the articles…'}</BlogMessage>
      ) : (
        <>
          <div className="aa-wrap ab-head">
            <h1>Questions from building AI agents, answered</h1>
            <div>
              <p className="aa-lead">Each article takes one question from real work and gives you the short answer first.</p>
              <form role="search" onSubmit={(e) => e.preventDefault()}>
                <label htmlFor="ab-search">Search all articles</label>
                <input id="ab-search" type="search" value={query} onChange={(e) => search(e.target.value)} placeholder="For example: token cost" autoComplete="off" enterKeyHint="search" />
              </form>
            </div>
          </div>
          {searchTerms(query).length ? <Results manifest={manifest} query={query} read={read} /> : <Topics manifest={manifest} read={read} />}
        </>
      )}
    </BlogShell>
  );
}
