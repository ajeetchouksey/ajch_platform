import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button, Flow, Rows } from '@aaryaai/brand/ui';
import { loadUseCaseById, type AnyUseCase, type FeaturedUseCase } from '@/lib/content-loader';
import { articleDate } from '@/lib/articles';
import { useMeta } from '@/lib/useMeta';
import { useRelationships } from '@/lib/useRelationships';
import { AfterReading } from '@/features/site/AfterReading';
import { DocPage, type DocSection } from '@/features/site/DocPage';
import { PageMessage, SiteShell } from '@/features/site/SiteShell';
import { examCode, mergeRelated, type RelatedItem } from '@/features/site/related';
import { Plain, PlainList } from '@/features/site/text';
import { flowOf, INTEGRATION_LABEL, PATTERN_LABEL, PERSON_DECIDES, VERTICAL_LABEL } from '../usecases-constants';

const Diagram = lazy(() => import('@/features/site/Diagram'));

const isWritten = (u: AnyUseCase): u is FeaturedUseCase => 'problem' in u;

function UseCase({ useCase: u }: { useCase: FeaturedUseCase }) {
  const computed = useRelationships(`usecase/${u.id}`);
  const decides = PERSON_DECIDES[u.id] ?? [];
  const chosen: RelatedItem[] = [
    ...(u.relatedUseCases ?? []).map((r) => ({ title: r.label, text: r.vertical, href: `/usecases/${r.id}` })),
    ...(u.relatedExams ?? []).map((r) => ({ title: `${examCode(r.exam)}, domain ${r.domain}`, text: r.why, href: `/skillup/${r.exam}` })),
    ...(u.relatedInterviewQs ?? []).map((q, i) => ({ title: `Interview question ${i + 1} on this design`, text: 'Practise it in Role Prep.', href: `/roleprep/q/${q}` })),
  ];
  const related = mergeRelated(chosen, computed);
  const part = (id: string, title: string, has: unknown, body: ReactNode): DocSection[] => (has ? [{ id, title, body }] : []);

  const sections: DocSection[] = [
    ...part('solution', 'The design', u.solution, <p><Plain text={u.solution ?? ''} /></p>),
    ...part('diagram', 'How it fits together', u.mermaidDiagram, <>
      <Suspense fallback={<p className="ab-wait">Drawing the diagram…</p>}><Diagram chart={u.mermaidDiagram ?? ''} caption={u.mermaidDiagramCaption} /></Suspense>
      {u.architectureNotes && <p><Plain text={u.architectureNotes} /></p>}
    </>),
    ...part('steps', 'Step by step', u.workflowSteps?.length, (
      <ol className="ab-steps">
        {(u.workflowSteps ?? []).map((s, i) => (
          <li key={i} className="ab-step" data-person={decides.includes(i + 1) || undefined}>
            {decides.includes(i + 1) && <b className="ab-person">A person decides</b>}
            <p><Plain text={s.trim()} /></p>
          </li>
        ))}
      </ol>
    )),
    ...part('insight', 'What matters most', u.keyInsights, <p><Plain text={u.keyInsights ?? ''} /></p>),
    ...part('fails', 'Where it fails', u.failureModes?.length, (
      <dl className="ab-facts">{(u.failureModes ?? []).map((f) => <div key={f.mode}><dt><Plain text={f.mode} /></dt><dd><Plain text={f.mitigation} /></dd></div>)}</dl>
    )),
    ...part('scale', 'When it grows', u.scalingConsiderations?.length, <PlainList items={u.scalingConsiderations ?? []} />),
    ...part('tools', 'What it’s built with', u.techStack?.length || u.integrations?.length, <>
      {!!u.techStack?.length && <dl className="ab-facts">{u.techStack.map((t) => <div key={t.category}><dt>{t.category}</dt><dd>{t.tools.join(', ')}</dd></div>)}</dl>}
      {!!u.integrations?.length && (
        <div className="ab-table" tabIndex={0} role="group" aria-label="Connected systems">
          <table>
            <thead><tr><th>Connected system</th><th>The agent</th><th>What for</th></tr></thead>
            <tbody>{u.integrations.map((s) => <tr key={s.system + s.type}><td>{s.system}</td><td>{INTEGRATION_LABEL[s.type?.toLowerCase()] ?? s.type}</td><td><Plain text={s.note} /></td></tr>)}</tbody>
          </table>
        </div>
      )}
    </>),
    ...part('related', 'Goes well with', related.length, <Rows items={related} />),
  ];

  const date = u.updatedDate ?? u.publishedDate;
  return (
    <DocPage vertical="usecases" art={<div className="aa-light ab-title-art ab-flow"><Flow steps={flowOf(u)} /></div>} section={{ label: 'Use cases', href: '/usecases' }} topic={VERTICAL_LABEL[u.vertical] ?? u.vertical} title={u.title}
      meta={<>
        {u.patterns.map((p) => <span key={p}>{PATTERN_LABEL[p] ?? p}</span>)}
        {date && <span>{u.updatedDate ? 'Updated' : 'Published'} <time dateTime={date}>{articleDate(date)}</time></span>}
      </>}
      summary={{ title: 'The problem', body: <><p><Plain text={u.problem} /></p>{u.whoItsFor && <p><b>Who it’s for:</b> {u.whoItsFor}</p>}</> }}
      contentsLabel="In this design" sections={sections}>
      <AfterReading voteId={`usecase-${u.id}`} title={u.title} path={`usecases/${u.id}`} category="general" />
    </DocPage>
  );
}

export default function UseCaseDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const [loaded, setLoaded] = useState<{ id: string; useCase: AnyUseCase | null }>({ id: '', useCase: null });

  useEffect(() => {
    let stale = false;
    loadUseCaseById(id).then((useCase) => { if (!stale) setLoaded({ id, useCase }); }).catch(() => { if (!stale) setLoaded({ id, useCase: null }); });
    return () => { stale = true; };
  }, [id]);

  const useCase = loaded.id === id ? loaded.useCase : null;
  useMeta({
    title: useCase?.title ?? 'Enterprise AI use cases',
    description: useCase && isWritten(useCase) ? useCase.problem : 'A worked design for an enterprise AI agent.',
    noindex: useCase !== null && !isWritten(useCase), // planned, not written yet
  });

  return (
    <SiteShell section="/usecases">
      {useCase && isWritten(useCase) ? <UseCase key={id} useCase={useCase} />
        : useCase ? <div className="aa-wrap ab-message"><h1>{useCase.title}</h1><p>This use case is planned. The full design isn’t written yet.</p><Button href="/usecases">See the written ones</Button></div>
        : <PageMessage>{loaded.id === id ? <>This use case didn’t load. It may have moved, or your connection dropped. <Link to="/usecases">See all use cases</Link></> : 'Loading the use case…'}</PageMessage>}
    </SiteShell>
  );
}
