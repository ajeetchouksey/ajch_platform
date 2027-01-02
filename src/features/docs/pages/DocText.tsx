import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Flow } from '@aaryaai/brand/ui';
import docs from '@/data/docs.json';
import { ArticleBody } from '@/features/blog/ArticleBody';
import { DocPage } from '@/features/site/DocPage';
import { PageMessage, SiteShell } from '@/features/site/SiteShell';
import { useMeta } from '@/lib/useMeta';
import { CHANGE_STEPS, splitDoc } from '../docs-constants';

const SOURCE = 'https://github.com/ajeetchouksey/ajch_platform/blob/main/public/content/platform-docs';

function Text({ id, title, text }: { id: string; title: string; text: string }) {
  const { opening, sections } = useMemo(() => splitDoc(text), [text]);
  return (
    <DocPage vertical="hub" art={<div className="aa-light ab-title-art ab-flow"><Flow steps={CHANGE_STEPS} /></div>}
      section={{ label: docs.title, href: '/docs' }} topic={id === 'architecture' ? 'How it works' : 'Write for AaryaAI'} title={title}
      meta={<a href={`${SOURCE}/${id}.md`}>Suggest a correction on GitHub</a>}
      summary={{ title: 'In short', body: <ArticleBody text={opening} /> }}
      contentsLabel="On this page" sections={sections.map((s) => ({ id: s.id, title: s.title, body: <ArticleBody text={s.text} /> }))}>
      <p className="ab-after"><Link to="/docs">All guides</Link></p>
    </DocPage>
  );
}

/** One text from public/content/platform-docs. The list is in src/data/docs.json. */
export default function DocText() {
  const { id = '' } = useParams<{ id: string }>();
  const doc = docs.docs.find((d) => d.id === id);
  const [loaded, setLoaded] = useState<{ id: string; text: string | null }>({ id: '', text: null });
  useMeta({ title: doc?.title ?? docs.title, description: doc?.text ?? docs.lead, noindex: !doc });

  useEffect(() => {
    if (!doc) return;
    let stale = false;
    fetch(`${import.meta.env.BASE_URL}content/platform-docs/${doc.id}.md`)
      .then((r) => (r.ok ? r.text() : null)).catch(() => null)
      .then((text) => { if (!stale) setLoaded({ id: doc.id, text }); });
    return () => { stale = true; };
  }, [doc]);

  const failed = !doc || (loaded.id === id && loaded.text === null);
  return (
    <SiteShell section="/docs">
      {doc && loaded.id === id && loaded.text !== null ? <Text key={id} id={id} title={doc.title} text={loaded.text} />
        : <PageMessage>{failed ? <>This guide didn’t load. It may have moved, or your connection dropped. <Link to="/docs">See all guides</Link></> : 'Loading the guide…'}</PageMessage>}
    </SiteShell>
  );
}
