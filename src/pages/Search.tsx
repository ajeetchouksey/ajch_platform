import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Rows, Section } from '@aaryaai/brand/ui';
import { useArticleTexts } from '@/features/blog/useArticles';
import { Marked } from '@/features/site/Marked';
import { SearchBox } from '@/features/site/SearchBox';
import { PageMessage, SiteShell } from '@/features/site/SiteShell';
import { articleDate } from '@/lib/articles';
import { KINDS, searchSite, type SiteEntry, type SiteHit } from '@/lib/site-search';
import { searchTerms, termPattern } from '@/lib/text-search';
import { useMeta } from '@/lib/useMeta';
import { useSearchText } from '@/lib/useSearchText';

const KIND = ['in'];

let index: Promise<SiteEntry[]> | null = null;

/** Written at build time by scripts/generate-og-shells.mjs, so it isn't there under `npm run dev`. */
function loadIndex(): Promise<SiteEntry[]> {
  index ??= fetch(`${import.meta.env.BASE_URL}site-search.json`).then((r) => {
    if (!r.ok) throw new Error(`site-search.json: ${r.status}`);
    return r.json() as Promise<SiteEntry[]>;
  }).catch((e: unknown) => { index = null; throw e; });
  return index;
}

function Hit({ hit: { entry, snippet }, pattern }: { hit: SiteHit; pattern: RegExp | null }) {
  const title = <Marked text={entry.title} pattern={pattern} />;
  return (
    <li className="ab-hit">
      <p className="ab-label">{KINDS.find((k) => k.id === entry.kind)?.one}</p>
      <h2>{entry.href.startsWith('/') ? <Link to={entry.href}>{title}</Link> : <a href={entry.href}>{title}</a>}</h2>
      <p className="ab-clamp"><Marked text={snippet ?? entry.about} pattern={pattern} /></p>
      {entry.date && <p className="ab-meta"><time dateTime={entry.date}>{articleDate(entry.date)}</time></p>}
    </li>
  );
}

function Results({ entries, query, kind, onKind }: { entries: SiteEntry[]; query: string; kind: string; onKind: (kind: string) => void }) {
  const texts = useArticleTexts(true);
  const { hits, exact } = useMemo(() => searchSite(entries, texts, query), [entries, texts, query]);
  const pattern = termPattern(searchTerms(query));
  const kinds = KINDS.map((k) => ({ ...k, count: hits.filter((h) => h.entry.kind === k.id).length })).filter((k) => k.count > 0);
  // A kind without results for these words would only show an empty page.
  const chosen = kinds.some((k) => k.id === kind) ? kind : '';
  const shown = chosen ? hits.filter((h) => h.entry.kind === chosen) : hits;
  return (
    <section className="aa-wrap ab-results" aria-label="Search results">
      <p className="ab-count" role="status">
        {hits.length === 0 ? `Nothing found for “${query.trim()}”. Try fewer or shorter words.`
          : !exact ? `Nothing has all of “${query.trim()}”. These come closest.` : `${shown.length} ${shown.length === 1 ? 'result' : 'results'} for “${query.trim()}”`}
      </p>
      {kinds.length > 1 && (
        <div className="ab-kinds" role="group" aria-label="Show only">
          <button type="button" className="ab-quiet" aria-pressed={!chosen} onClick={() => onKind('')}>All {hits.length}</button>
          {kinds.map((k) => <button key={k.id} type="button" className="ab-quiet" aria-pressed={chosen === k.id} onClick={() => onKind(k.id)}>{k.many} {k.count}</button>)}
        </div>
      )}
      <ul>{shown.map((h) => <Hit key={h.entry.href} hit={h} pattern={pattern} />)}</ul>
    </section>
  );
}

export default function Search() {
  const [params, setParams] = useSearchParams();
  const [typed, type] = useSearchText(KIND);
  const query = useDeferredValue(typed);
  const [entries, setEntries] = useState<SiteEntry[] | null>(null);
  const [failed, setFailed] = useState(false);

  useMeta({ title: 'Search', description: 'Search the articles, use cases, labs, exams and tools on AaryaAI.' });
  useEffect(() => { loadIndex().then(setEntries).catch(() => setFailed(true)); }, []);

  const setKind = (kind: string) => setParams((p) => { if (kind) p.set('in', kind); else p.delete('in'); return p; }, { replace: true, preventScrollReset: true });
  const asked = searchTerms(query).length > 0;
  return (
    <SiteShell section="/search">
      <div className="aa-wrap ab-head">
        <h1>Find it on AaryaAI</h1>
        <div>
          <p className="aa-lead">Articles, use cases, labs, exams and tools, in one search.</p>
          <SearchBox value={typed} onChange={(e) => type(e.target.value)} onSubmit={() => (document.activeElement as HTMLElement | null)?.blur()} autoFocus={!typed} />
        </div>
      </div>
      {failed ? <PageMessage>The search didn’t load. Check your connection and reload the page.</PageMessage>
        : asked && !entries ? <PageMessage>Loading the search…</PageMessage>
          : asked && entries ? <Results entries={entries} query={query} kind={params.get('in') ?? ''} onKind={setKind} />
            : (
              <Section title="Or start here" split>
                <Rows items={[
                  { title: 'All sections', text: 'Every part of the site on one page.', href: '/home' },
                  { title: 'Ask a question', text: 'In the open, on GitHub Discussions.', href: 'https://github.com/ajeetchouksey/ajch_platform/discussions' },
                ]} />
              </Section>
            )}
    </SiteShell>
  );
}
