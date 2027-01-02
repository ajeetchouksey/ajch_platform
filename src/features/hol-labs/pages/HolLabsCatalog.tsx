import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Rows, Section } from '@aaryaai/brand/ui';
import { loadHolLabsIndex, type HolLabsIndex, type HolLabSummary } from '@/lib/content-loader';
import { useMeta } from '@/lib/useMeta';
import { PageMessage, SiteShell } from '@/features/site/SiteShell';
import { examCode } from '@/features/site/related';
import { COST_TIER_LABEL, DOMAIN_LABELS, duration, LEVEL_LABEL, RETIRES } from '../hol-labs-constants';

function Row({ lab }: { lab: HolLabSummary }) {
  const retires = RETIRES[lab.id];
  return (
    <li className="ab-row" data-vertical="labs">
      <div className="aa-light ab-thumb ab-time">{duration(lab.estimatedMinutes)}</div>
      <div>
        <p className="ab-label">{DOMAIN_LABELS[lab.domain] ?? lab.domain}</p>
        <h3><Link to={`/hol-labs/${lab.id}`}>{lab.title}</Link></h3>
        <p>{lab.tagline}</p>
        <p className="ab-meta"><span>{COST_TIER_LABEL[lab.costTier]}</span><span>{LEVEL_LABEL[lab.difficulty]}</span></p>
        {retires && <p className="ab-date">{retires.note}</p>}
      </div>
    </li>
  );
}

export default function HolLabsCatalog() {
  const [index, setIndex] = useState<HolLabsIndex | null>(null);
  const [failed, setFailed] = useState(false);
  // /hol-labs?exam=ab731 is how an exam points to the labs that go with it.
  const exam = useSearchParams()[0].get('exam');

  useMeta({
    title: 'Hands-on AI labs',
    description: 'Guided labs on Microsoft Foundry and AI governance. Each one shows the time and the Azure cost before you start, and how to check and clean up at the end.',
  });

  useEffect(() => { loadHolLabsIndex().then(setIndex).catch(() => setFailed(true)); }, []);

  if (!index) return <SiteShell section="/hol-labs"><PageMessage>{failed ? 'The labs didn’t load. Check your connection and reload the page.' : 'Loading the labs…'}</PageMessage></SiteShell>;

  const labs = index.labs.filter((l) => !exam || l.relatedExamIds.includes(exam))
    // Labs without an end date first.
    .sort((a, b) => Number(a.id in RETIRES) - Number(b.id in RETIRES));
  return (
    <SiteShell section="/hol-labs">
      <div className="aa-wrap ab-head">
        <h1>Build one working thing</h1>
        <p className="aa-lead">Each lab tells you the time and the Azure cost before you start, and how to check your work and clean up at the end.</p>
      </div>
      <div className="aa-wrap ab-list">
        {exam && <p className="ab-count" role="status">{labs.length ? `Labs that go with ${examCode(exam)}` : `No lab goes with ${examCode(exam)} yet`}. <Link to="/hol-labs">Show all labs</Link></p>}
        <ul>{labs.map((l) => <Row key={l.id} lab={l} />)}</ul>
      </div>
      <Section title="A step no longer works?" split>
        <Rows items={[
          { title: 'Tell us which one', text: 'Open an issue on the labs repository on GitHub.', href: 'https://github.com/ajeetchouksey/ajch_hol_labs/issues' },
          { title: 'Suggest the next lab', text: 'Say what you want to build, and where you got stuck.', href: '/contribute' },
        ]} />
      </Section>
    </SiteShell>
  );
}
