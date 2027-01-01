import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Art, Button } from '@aaryaai/brand/ui';
import { articleDate, isArchived, markAsRead, minutes, nextStep, type NextStep } from '@/lib/articles';
import { trackEvent } from '@/lib/analytics';
import { loadBlogPost, loadPlatformStats } from '@/lib/content-loader';
import { resolveContentUrl } from '@/lib/content-manifest';
import { sharePost } from '@/lib/share';
import { useHelpful } from '@/lib/useHelpful';
import { useMeta } from '@/lib/useMeta';
import type { BlogManifest, BlogPostMeta } from '@/types/content';
import { ArticleBody } from '../ArticleBody';
import { BlogMessage, BlogShell } from '../BlogShell';
import { useArticles } from '../useArticles';

interface Heading { id: string; text: string }

const AUTHOR_PAGE: Record<string, string> = { 'Ajeet Chouksey': '/maintainer', 'Ajeet Kumar Chouksey': '/maintainer' };

function Contents({ headings, active }: { headings: Heading[]; active?: string }) {
  return (
    <ul>
      {headings.map((h) => <li key={h.id}><a href={`#${h.id}`} aria-current={h.id === active ? 'location' : undefined}>{h.text}</a></li>)}
    </ul>
  );
}

function Views({ path }: { path: string }) {
  const [views, setViews] = useState(0);
  useEffect(() => {
    loadPlatformStats().then((s) => {
      const all = s.pageViews?.byPath;
      const n = all && Object.hasOwn(all, path) ? all[path] : 0;
      if (typeof n === 'number') setViews(n);
    }).catch(() => {});
  }, [path]);
  return views > 0 ? <span>{views.toLocaleString('en-GB')} {views === 1 ? 'view' : 'views'}</span> : null;
}

/** Reading position: one thin bar at the top, the current section, read marks and the scroll-depth figures. */
function useReading(slug: string, headings: Heading[], ready: boolean) {
  const article = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>();
  useEffect(() => {
    if (!ready) return;
    let furthest = 0;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = article.current?.getBoundingClientRect();
      if (!box) return;
      const pct = Math.min(100, Math.max(0, ((window.innerHeight - box.top) / box.height) * 100));
      const read = box.top >= 0 && box.bottom > window.innerHeight ? 0 : pct;
      if (bar.current) bar.current.style.transform = `scaleX(${read / 100})`;
      for (const step of [25, 50, 75, 90]) if (furthest < step && read >= step) trackEvent('scroll_depth', { post_slug: slug, pct: step });
      if (read >= 90) markAsRead(slug);
      furthest = Math.max(furthest, read);
      let current: string | undefined;
      for (const h of headings) if ((document.getElementById(h.id)?.getBoundingClientRect().top ?? Infinity) < 140) current = h.id;
      setActive(current);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(frame); };
  }, [slug, headings, ready]);
  return { article, bar, active };
}

function AfterReading({ post }: { post: BlogPostMeta }) {
  const { vote, cast } = useHelpful(`blog-${post.slug}`);
  const [shared, setShared] = useState(false);
  const share = async () => {
    if ((await sharePost({ title: post.title, url: window.location.origin + window.location.pathname })) === 'copied') {
      setShared(true);
      setTimeout(() => setShared(false), 2200);
    }
  };
  const discuss = `https://github.com/ajeetchouksey/ajch_platform/discussions/new?category=field-notes&title=${encodeURIComponent(`blog/${post.slug}`)}`;
  return (
    <div className="ab-after">
      <div role="group" aria-label="Did this help?">
        <b aria-live="polite">{vote === 'up' ? 'Glad it helped.' : vote === 'down' ? 'Thanks. Tell us what’s missing.' : 'Did this help?'}</b>
        <button type="button" className="ab-quiet" aria-pressed={vote === 'up'} onClick={() => cast('up')}>Yes</button>
        <button type="button" className="ab-quiet" aria-pressed={vote === 'down'} onClick={() => cast('down')}>Not really</button>
      </div>
      <div>
        <button type="button" className="ab-quiet" onClick={share}><span aria-live="polite">{shared ? 'Link copied' : 'Share'}</span></button>
        <a className="ab-quiet" href={discuss}>Discuss on GitHub</a>
      </div>
    </div>
  );
}

function Next({ next }: { next: NextStep }) {
  const [vertical, art, action] = next.href.startsWith('/usecases/') ? ['usecases', 'use-cases', 'See the design']
    : next.href.startsWith('/hol-labs/') ? ['labs', 'labs', 'Open the lab'] : ['articles', next.href.replace('/blog/', ''), 'Read it next'];
  return (
    <aside className="aa-ground ab-lead ab-next" data-vertical={vertical} aria-label="Read next">
      <div>
        <h2>{next.title}</h2>
        {next.why && <p>{next.why}</p>}
        <Button href={next.href} tone="white">{action}</Button>
      </div>
      <Art name={art} className="ab-lead-art" />
    </aside>
  );
}

function Article({ post, text, manifest }: { post: BlogPostMeta; text: string; manifest: BlogManifest }) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const { article, bar, active } = useReading(post.slug, headings, true);
  const old = isArchived(post);
  const topic = manifest.topics?.find((t) => t.id === post.topic);
  const next = nextStep(post, manifest);
  const authorPage = AUTHOR_PAGE[post.author] ?? (post.authorGitHub && `https://github.com/${post.authorGitHub}`);

  // The contents list is read from the drawn article, so it can only ever show real headings.
  useLayoutEffect(() => {
    const found = [...(article.current?.querySelectorAll<HTMLElement>('h2[id]') ?? [])].map((h) => ({ id: h.id, text: h.textContent ?? '' }));
    setHeadings(found.filter((h) => h.text));
    if (window.location.hash) document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView();
  }, [text, article]);

  return (
    <>
      <div className="ab-bar" aria-hidden="true"><div ref={bar} /></div>
      <header className="aa-wrap ab-title" data-old={old || undefined} data-narrow={(old && headings.length < 2) || undefined}>
        <div>
          <p className="ab-crumb"><Link to="/blog">Articles</Link>{old ? <Link to="/blog/archive">Earlier articles</Link> : topic && <Link to={`/blog#${topic.id}`}>{topic.title}</Link>}</p>
          <h1>{post.title}</h1>
          <p className="ab-meta">
            {authorPage?.startsWith('/') ? <Link to={authorPage} rel="author">{post.author}</Link> : authorPage ? <a href={authorPage} rel="author">{post.author}</a> : <span>{post.author}</span>}
            <time dateTime={post.date}>{articleDate(post.date)}</time>
            {post.updated && post.updated !== post.date && <span>Updated <time dateTime={post.updated}>{articleDate(post.updated)}</time></span>}
            <span>{minutes(post.readingTime)}</span>
            <Views path={`/blog/${post.slug}`} />
          </p>
        </div>
        {!old && <Art name={post.slug} className="aa-light ab-title-art" />}
      </header>
      <div className="aa-wrap ab-article" data-toc={headings.length > 1 || undefined}>
        {headings.length > 1 && <nav className="ab-toc" aria-label="In this article"><b>In this article</b><Contents headings={headings} active={active} /></nav>}
        <div>
          {old && <p className="ab-old-note"><b>Written in {post.date.slice(0, 4)}.</b> Products and steps have changed since. Check the current documentation before you follow it.</p>}
          {post.question && post.shortAnswer && <section className="ab-answer" aria-label="Short answer"><h2>{post.question}</h2><p>{post.shortAnswer}</p></section>}
          {headings.length > 1 && <details className="ab-toc-small"><summary>In this article</summary><Contents headings={headings} /></details>}
          <div className="ab-text" ref={article}><ArticleBody text={text} /></div>
          <AfterReading post={post} key={post.slug} />
        </div>
      </div>
      <div className="aa-wrap ab-end">
        {next ? <Next next={next} /> : <Button href="/blog/archive" tone="quiet">All earlier articles</Button>}
      </div>
    </>
  );
}

export default function BlogPost() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { manifest, failed } = useArticles();
  const [loaded, setLoaded] = useState<{ slug: string; text: string | null }>({ slug: '', text: null });
  const post = manifest?.posts.find((p) => p.slug === slug);

  useEffect(() => {
    let stale = false;
    loadBlogPost(slug)
      .then((md) => { if (!stale) setLoaded({ slug, text: md.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n*/, '') }); })
      .catch(() => { if (!stale) setLoaded({ slug, text: null }); });
    return () => { stale = true; };
  }, [slug]);

  const image = post?.image && resolveContentUrl(post.image);
  useMeta({
    title: post?.title,
    description: post?.excerpt ?? post?.title,
    canonicalUrl: `https://aaryaai.dev/blog/${slug}`,
    ogImage: image ? new URL(image, 'https://aaryaai.dev').href : undefined,
  });

  const missing = failed || (manifest && !post) || (loaded.slug === slug && loaded.text === null);
  return (
    <BlogShell>
      {post && manifest && loaded.slug === slug && loaded.text !== null ? <Article key={slug} post={post} text={loaded.text} manifest={manifest} />
        : <BlogMessage>{missing ? <>This article didn’t load. It may have moved, or your connection dropped. <Link to="/blog">See all articles</Link></> : 'Loading the article…'}</BlogMessage>}
    </BlogShell>
  );
}
