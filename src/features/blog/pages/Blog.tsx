import { useDeferredValue, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Art, Rows, Section, Strip } from '@aaryaai/brand/ui';
import { articleDate, groupByTopic, minutes, readSlugs, splitArticles } from '@/lib/articles';
import { searchArticles } from '@/lib/article-search';
import { searchTerms, termPattern } from '@/lib/text-search';
import { Marked } from '@/features/site/Marked';
import { useMeta } from '@/lib/useMeta';
import { useSearchText } from '@/lib/useSearchText';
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

function Results({ manifest, query, read }: { manifest: BlogManifest; query: string; read: Set<string> }) {
  const texts = useArticleTexts(true);
  const hits = useMemo(() => searchArticles(manifest.posts, texts, query), [manifest, texts, query]);
  const pattern = termPattern(searchTerms(query));
  return (
    <section className="aa-wrap ab-results" aria-label="Search results">
      <p className="ab-count" role="status">
        {hits.length === 0 ? `No article found for “${query.trim()}”. Try fewer or shorter words.` : `${hits.length} ${hits.length === 1 ? 'article' : 'articles'} for “${query.trim()}”`}
        {' '}<Link to={`/search?q=${encodeURIComponent(query.trim())}`}>Search the whole site</Link>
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

/** ?tag= is how older links to this page filtered it. */
const queryOf = (params: URLSearchParams) => params.get('q') ?? params.get('tag') ?? '';

export default function Blog() {
  const { manifest, failed } = useArticles();
  const [typed, type] = useSearchText([], queryOf);
  const query = useDeferredValue(typed);
  const read = useMemo(() => readSlugs(), []);

  useMeta({
    title: 'Articles on building AI agents',
    description: 'Each article answers one question about building AI agents on Azure and beyond, with the short answer first.',
  });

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
                <input id="ab-search" type="search" value={typed} onChange={(e) => type(e.target.value)} placeholder="For example: token cost" autoComplete="off" enterKeyHint="search" />
              </form>
            </div>
          </div>
          {searchTerms(query).length ? <Results manifest={manifest} query={query} read={read} /> : <Topics manifest={manifest} read={read} />}
        </>
      )}
    </BlogShell>
  );
}
