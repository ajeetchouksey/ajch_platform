import { Link } from 'react-router-dom';
import { Rows, Section } from '@aaryaai/brand/ui';
import maintainer from '@/data/maintainer.json';
import { SiteShell } from '@/features/site/SiteShell';
import { useMeta } from '@/lib/useMeta';

/** Who writes AaryaAI. Every fact is in src/data/maintainer.json. */
export default function Maintainer() {
  useMeta({ title: 'Ajeet Chouksey, AI and Cloud Architect', description: 'Ajeet Chouksey writes AaryaAI: articles, agent designs and guided labs on Azure AI, agents and DevOps. Background, projects and how to get in touch.' });
  return (
    <SiteShell section="/maintainer">
      <div className="aa-wrap ab-title ab-person-page">
        <div>
          <h1>Ajeet Chouksey</h1>
          <p className="aa-lead">{maintainer.title}, {maintainer.location}</p>
          <p className="ab-bio">{maintainer.bio}</p>
          <p className="ab-links">{maintainer.links.map((l) => <a key={l.url} href={l.url} rel="me">{l.label === 'Blog' ? 'Earlier blog' : l.label}</a>)}</p>
        </div>
        <img className="ab-photo" src={maintainer.avatar} alt="Ajeet Chouksey" width={480} height={480} />
      </div>
      <div className="aa-wrap ab-topics">
        <section className="ab-topic">
          <div><h2>Current work</h2></div>
          <Rows items={maintainer.focusAreas} />
        </section>
        <section className="ab-topic">
          <div><h2>Projects</h2></div>
          <Rows items={maintainer.featuredProjects.map((p) => ({ title: p.name, text: `${p.description} Built with ${p.tech.join(', ')}.`, href: p.url }))} />
        </section>
        <section className="ab-topic">
          <div><h2>Certifications</h2></div>
          <Rows items={maintainer.certifications.map((c) => ({ title: c.title, text: `${c.issuer}, ${c.year}` }))} />
        </section>
        <section className="ab-topic">
          <div><h2>Tools and platforms</h2></div>
          <Rows items={maintainer.techStack.map((t) => ({ title: t.category, text: t.items.join(', ') }))} />
        </section>
      </div>
      <Section title="On AaryaAI" lead="Ajeet decides what gets written and approves everything that goes live." split>
        <p className="ab-links"><Link to="/blog">Articles</Link><Link to="/usecases">Agent designs</Link><Link to="/hol-labs">Labs</Link><Link to="/team">How the work is done</Link></p>
      </Section>
    </SiteShell>
  );
}
