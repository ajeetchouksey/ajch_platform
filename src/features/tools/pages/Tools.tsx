import { Rows, Section } from '@aaryaai/brand/ui';
import groups from '@/data/tools.json';
import { SiteShell } from '@/features/site/SiteShell';
import { useMeta } from '@/lib/useMeta';

const LEAD = 'Small tools for building with language models. They run in your browser, and nothing you type is sent anywhere.';

export default function Tools() {
  useMeta({ title: 'Tools for building AI agents', description: LEAD });
  return (
    <SiteShell section="/tools">
      <div className="aa-wrap ab-head ab-head-plain">
        <h1>Tools for building agents</h1>
        <p className="aa-lead">{LEAD}</p>
      </div>
      <div className="aa-wrap ab-topics">
        {groups.map((g) => (
          <section key={g.title} className="ab-topic">
            <div><h2>{g.title}</h2><p>{g.text}</p></div>
            <Rows items={g.tools.map((t) => ({ title: t.title, text: t.description, href: `/tools/${t.id}` }))} />
          </section>
        ))}
      </div>
      <Section title="Missing a tool?" split>
        <Rows items={[
          { title: 'Suggest one', text: 'Say what you keep doing by hand, and what the tool should give you.', href: '/contribute?type=tool' },
          { title: 'Ask or discuss', text: 'Questions about a tool go to the discussions on GitHub.', href: 'https://github.com/ajeetchouksey/ajch_platform/discussions' },
        ]} />
      </Section>
    </SiteShell>
  );
}
