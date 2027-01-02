import { Link } from 'react-router-dom';
import { Flow, Rows, Section } from '@aaryaai/brand/ui';
import maintainer from '@/data/maintainer.json';
import { SiteShell } from '@/features/site/SiteShell';
import { useMeta } from '@/lib/useMeta';

const REPO = 'https://github.com/ajeetchouksey/ajch_platform';

/** How a piece of work gets onto the site. `person` marks what Ajeet does. */
const STEPS: { title: string; text: string; person?: boolean }[] = [
  { title: 'Ajeet decides what to work on', text: 'A new article, a correction or a feature starts with Ajeet’s decision, often from an issue on GitHub.', person: true },
  { title: 'A lead agent plans it', text: 'It splits the work into parts and gives each one to an agent with a single job.' },
  { title: 'The writing and building agents draft it', text: 'Each one may change only its own part of the site.' },
  { title: 'Other agents check it', text: 'A security check runs before and after every change. Automatic tests run on GitHub.' },
  { title: 'Ajeet approves it, or sends it back', text: 'Nothing goes live without that approval.', person: true },
];

/** The agents behind the public content and the site. The file names are in .claude/agents. */
const GROUPS: { title: string; text: string; agents: { file: string; name: string; text: string }[] }[] = [
  {
    title: 'Plan', text: 'They turn a request into a plan and hand out the parts.',
    agents: [
      { file: 'staff-engineer', name: 'Staff Engineer', text: 'Takes each request and passes it to the right agent.' },
      { file: 'product-manager', name: 'Product Manager', text: 'Keeps the list of what to build next, and why.' },
      { file: 'content-lead', name: 'Content Lead', text: 'Plans an article from first idea to publication.' },
      { file: 'usecase-lead', name: 'Usecase Lead', text: 'Plans the agent designs.' },
      { file: 'hol-lab-lead', name: 'HOL Lab Lead', text: 'Plans the hands-on labs.' },
      { file: 'curriculum-engineer', name: 'Curriculum Engineer', text: 'Reads the official study guides and plans exam content.' },
    ],
  },
  {
    title: 'Write', text: 'Each one writes one kind of content.',
    agents: [
      { file: 'tech-writer', name: 'Tech Writer', text: 'Drafts the articles.' },
      { file: 'usecase-writer', name: 'Usecase Writer', text: 'Drafts the agent designs.' },
      { file: 'hol-lab-writer', name: 'HOL Lab Writer', text: 'Drafts the labs, step by step.' },
      { file: 'docs-engineer', name: 'Docs Engineer', text: 'Writes the study notes.' },
      { file: 'assessment-engineer', name: 'Assessment Engineer', text: 'Writes the practice questions.' },
    ],
  },
  {
    title: 'Build', text: 'They change the site itself.',
    agents: [
      { file: 'platform-architect', name: 'Platform Architect', text: 'Plans changes to the site and hands out the parts.' },
      { file: 'frontend-engineer', name: 'Frontend Engineer', text: 'Builds the pages.' },
      { file: 'design-systems-engineer', name: 'Design Systems Engineer', text: 'Looks after the shared design parts.' },
      { file: 'sre', name: 'SRE', text: 'Runs releases and the automatic checks on GitHub.' },
    ],
  },
  {
    title: 'Check', text: 'They read the work and report what’s wrong, before it goes live.',
    agents: [
      { file: 'appsec-engineer', name: 'AppSec Engineer', text: 'Checks every change for security problems, before and after it’s written.' },
      { file: 'qa-engineer', name: 'QA Engineer', text: 'Checks that diagrams are correct and readable.' },
      { file: 'blueprint-gap-analyst', name: 'Blueprint Gap Analyst', text: 'Compares each exam with the official study guide.' },
    ],
  },
];

export default function Team() {
  useMeta({ title: 'One person and a team of agents', description: 'AaryaAI is made by Ajeet Chouksey with a team of AI agents. How a change gets onto the site, who does what, and who decides.' });
  return (
    <SiteShell section="/team">
      <div className="aa-wrap ab-title">
        <div>
          <h1>One person and a team of agents</h1>
          <p className="aa-lead">Agents plan, write, build and check AaryaAI. Ajeet Chouksey decides what they work on and what goes live.</p>
        </div>
        <div className="aa-light ab-title-art ab-flow"><Flow steps={STEPS.map((s) => !!s.person)} /></div>
      </div>
      <Section title="How a change reaches the site" lead="Gold marks the steps a person takes." split>
        <div className="ab-text">
          <ol className="ab-steps">
            {STEPS.map((s) => (
              <li key={s.title} className="ab-step" data-person={s.person || undefined}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>
      <div className="aa-wrap ab-topics">
        {GROUPS.map((g) => (
          <section key={g.title} className="ab-topic">
            <div><h2>{g.title}</h2><p>{g.text}</p></div>
            <Rows items={g.agents.map((a) => ({ title: a.name, text: a.text, href: `${REPO}/blob/main/.claude/agents/${a.file}.md` }))} />
          </section>
        ))}
        <p>Each name opens the agent’s instructions on GitHub. <a href={`${REPO}/tree/main/.claude/agents`}>See every agent, including the smaller ones</a></p>
      </div>
      <Section title="Ajeet Chouksey" lead={`${maintainer.title}, ${maintainer.location}`} split>
        <p className="ab-links">
          <Link to="/maintainer">Background and projects</Link>
          {maintainer.links.map((l) => <a key={l.url} href={l.url}>{l.label === 'Blog' ? 'Earlier blog' : l.label}</a>)}
        </p>
      </Section>
    </SiteShell>
  );
}
