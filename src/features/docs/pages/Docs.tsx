import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Flow, Rows } from '@aaryaai/brand/ui';
import docs from '@/data/docs.json';
import { SiteShell } from '@/features/site/SiteShell';
import { useMeta } from '@/lib/useMeta';
import { CHANGE_STEPS } from '../docs-constants';

const REPO = 'https://github.com/ajeetchouksey/ajch_platform';
const [overview, ...guides] = docs.docs.map((d) => ({ title: d.title, text: d.text, href: `/docs/${d.id}` }));

/** Addresses from before each text had its own page: /docs?doc=blog-content-guide. */
const OLD_DOCS: Record<string, string> = {
  architecture: '/docs/architecture',
  'agent-ecosystem': '/team',
  'blog-content-guide': '/docs/write-an-article',
  'usecases-content-guide': '/docs/write-a-use-case',
  'hol-labs-content-guide': '/docs/write-a-lab',
  'skillup-content-guide': '/docs/write-exam-content',
};

export default function Docs() {
  useMeta({ title: docs.title, description: docs.lead });
  const old = useSearchParams()[0].get('doc');
  if (old && Object.hasOwn(OLD_DOCS, old)) return <Navigate to={OLD_DOCS[old]} replace />;
  return (
    <SiteShell section="/docs">
      <div className="aa-wrap ab-title">
        <div>
          <h1>{docs.title}</h1>
          <p className="aa-lead">{docs.lead}</p>
        </div>
        <div className="aa-light ab-title-art ab-flow"><Flow steps={CHANGE_STEPS} /></div>
      </div>
      <div className="aa-wrap ab-topics">
        <section className="ab-topic">
          <div><h2>See how it works</h2><p>The site, its content, and who does what.</p></div>
          <Rows items={[
            overview,
            { title: 'One person and a team of agents', text: 'Which agents plan, write, build and check, and what Ajeet decides.', href: '/team' },
            { title: 'Every change', text: 'The history of the site, on GitHub.', href: `${REPO}/commits/main` },
          ]} />
        </section>
        <section className="ab-topic">
          <div><h2>Write for AaryaAI</h2><p>For people who use Git. Ajeet reads everything before it goes live.</p></div>
          <Rows items={guides} />
        </section>
        <p>No Git? <Link to="/contribute">Send an idea or a draft from the Contribute page</Link></p>
      </div>
    </SiteShell>
  );
}
