import { Rows, Strip } from '@aaryaai/brand/ui';
import sections from '@/data/sections.json';
import { SiteShell } from '@/features/site/SiteShell';
import { useMeta } from '@/lib/useMeta';
import { useResume } from '@/lib/useResume';

/** The index of the whole site, linked from every footer. The list itself is in src/data/sections.json. */
export default function Sections() {
  useMeta({ title: sections.title, description: sections.lead });
  const resume = useResume();
  return (
    <SiteShell section="/home">
      <div className="aa-wrap ab-head ab-head-plain">
        <h1>{sections.title}</h1>
        <p className="aa-lead">{sections.lead}</p>
      </div>
      {resume && <Strip lead="Welcome back" href={`/skillup/${resume.id}`}>Carry on with {resume.name}</Strip>}
      <div className="aa-wrap ab-topics">
        {sections.groups.map((g) => (
          <section key={g.title} className="ab-topic">
            <div><h2>{g.title}</h2><p>{g.text}</p></div>
            <Rows items={g.pages} />
          </section>
        ))}
      </div>
    </SiteShell>
  );
}
