import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Art, Rows } from '@aaryaai/brand/ui';
import { loadHolLabById, loadHolLabsIndex, type HolLab, type HolLabStep } from '@/lib/content-loader';
import { useMeta } from '@/lib/useMeta';
import { useRelationships } from '@/lib/useRelationships';
import { CodeBox } from '@/features/site/CodeBox';
import { AfterReading } from '@/features/site/AfterReading';
import { DocPage, type DocSection } from '@/features/site/DocPage';
import { PageMessage, SiteShell } from '@/features/site/SiteShell';
import { examCode, mergeRelated, type RelatedItem } from '@/features/site/related';
import { Plain, PlainList } from '@/features/site/text';
import { COST_TIER_LABEL, DOMAIN_LABELS, duration, LEVEL_LABEL, RELATION_LABEL, RETIRES } from '../hol-labs-constants';

const Diagram = lazy(() => import('@/features/site/Diagram'));

function Step({ step, lab }: { step: HolLabStep; lab: HolLab }) {
  return (
    <li className="ab-step">
      <h3 id={`step-${step.order}`}>{step.title}</h3>
      <p><Plain text={step.instructions} /></p>
      {step.code && <CodeBox language={step.code.language} text={step.code.snippet} />}
      <dl className="ab-facts">
        <div><dt>You should see</dt><dd><Plain text={step.expectedResult} /></dd></div>
        <div><dt>Why it matters</dt><dd><Plain text={step.whyItMatters} /></dd></div>
      </dl>
      {lab.conceptChecks.filter((c) => c.afterStep === step.order).map((c) => (
        <details key={c.question} className="ab-check"><summary><Plain text={c.question} /></summary><p><Plain text={c.answer} /></p></details>
      ))}
    </li>
  );
}

function Lab({ lab, titles }: { lab: HolLab; titles: Map<string, string> }) {
  const computed = useRelationships(`lab/${lab.id}`);
  const cost = lab.costEstimate;
  const retires = RETIRES[lab.id];
  const chosen: RelatedItem[] = [
    ...lab.relatedLabs.map((r) => ({ title: titles.get(r.id) ?? RELATION_LABEL[r.relation], text: `${RELATION_LABEL[r.relation]}. ${r.why}`, href: `/hol-labs/${r.id}` })),
    ...lab.relatedBlogPosts.map((r) => ({ title: computed.find((e) => e.url === `/blog/${r.slug}`)?.title ?? 'Read the article', text: r.why, href: `/blog/${r.slug}` })),
    ...lab.relatedUseCases.map((r) => ({ title: computed.find((e) => e.url === `/usecases/${r.id}`)?.title ?? 'See the use case', text: r.why, href: `/usecases/${r.id}` })),
    ...lab.relatedExams.map((r) => ({ title: `${examCode(r.exam)}, domain ${r.domain}`, text: r.why, href: `/skillup/${r.exam}` })),
  ];
  const related = mergeRelated(chosen, computed);

  const sections: DocSection[] = [
    { id: 'approach', title: 'Why this approach', body: <p><Plain text={lab.approachRationale} /></p> },
    { id: 'before', title: 'Before you start', body: <>
      <PlainList items={lab.prerequisites} />
      <p><b>{COST_TIER_LABEL[cost.tier]}{cost.monthlyEstimateUSD > 0 && `, about $${cost.monthlyEstimateUSD} a month if you leave it running`}.</b> <Plain text={cost.freeTierNotes} /></p>
    </> },
    { id: 'learn', title: 'What you’ll be able to do', body: <PlainList items={lab.learningObjectives} /> },
    ...(lab.mermaidDiagram ? [{ id: 'flow', title: 'The flow', body: <Suspense fallback={<p className="ab-wait">Drawing the diagram…</p>}><Diagram chart={lab.mermaidDiagram} caption={lab.mermaidDiagramCaption} /></Suspense> }] : []),
    { id: 'steps', title: `${lab.steps.length} steps`, body: <ol className="ab-steps">{lab.steps.map((s) => <Step key={s.order} step={s} lab={lab} />)}</ol> },
    { id: 'check', title: 'Check your work', body: <PlainList items={lab.validationChecklist} /> },
    { id: 'clean-up', title: 'Clean up', body: <PlainList items={lab.cleanup} /> },
    ...(related.length ? [{ id: 'related', title: 'Goes well with', body: <Rows items={related} /> }] : []),
  ];

  return (
    <DocPage vertical="labs" art={<Art name="labs" className="aa-light ab-title-art" />} section={{ label: 'Labs', href: '/hol-labs' }} topic={DOMAIN_LABELS[lab.domain] ?? lab.domain} title={lab.title}
      meta={<><span>{duration(lab.estimatedMinutes)}</span><span>{COST_TIER_LABEL[cost.tier]}</span><span>{LEVEL_LABEL[lab.difficulty]}</span></>}
      summary={{ title: 'The problem', body: <>
        <p><Plain text={lab.problemStatement} /></p>
        {retires && <p className="ab-date">{retires.note} <a href={retires.guide}>Microsoft’s migration guide</a></p>}
      </> }}
      contentsLabel="In this lab" sections={sections}>
      <AfterReading voteId={`hol-lab-${lab.id}`} title={lab.title} path={`hol-labs/${lab.id}`} category="general" />
    </DocPage>
  );
}

export default function HolLabDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const [loaded, setLoaded] = useState<{ id: string; lab: HolLab | null }>({ id: '', lab: null });
  const [titles, setTitles] = useState(new Map<string, string>());

  useEffect(() => {
    let stale = false;
    loadHolLabById(id).then((lab) => { if (!stale) setLoaded({ id, lab }); }).catch(() => { if (!stale) setLoaded({ id, lab: null }); });
    return () => { stale = true; };
  }, [id]);
  useEffect(() => { loadHolLabsIndex().then((i) => setTitles(new Map(i.labs.map((l) => [l.id, l.title])))).catch(() => {}); }, []);

  const lab = loaded.id === id ? loaded.lab : null;
  useMeta({ title: lab?.title ?? 'Hands-on AI labs', description: lab?.problemStatement ?? 'A guided, hands-on AI lab.' });

  return (
    <SiteShell section="/hol-labs">
      {lab ? <Lab key={id} lab={lab} titles={titles} />
        : <PageMessage>{loaded.id === id ? <>This lab didn’t load. It may have moved, or your connection dropped. <Link to="/hol-labs">See all labs</Link></> : 'Loading the lab…'}</PageMessage>}
    </SiteShell>
  );
}
