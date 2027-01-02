import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Flow, Rows, Section } from '@aaryaai/brand/ui';
import { loadAllUseCases, loadUseCaseById, loadWrittenUseCaseIds, type AnyUseCase } from '@/lib/content-loader';
import { useMeta } from '@/lib/useMeta';
import { PageMessage, SiteShell } from '@/features/site/SiteShell';
import { flowOf, PATTERN_LABEL, PERSON_DECIDES, VERTICAL_LABEL } from '../usecases-constants';

const problemOf = (u: AnyUseCase) => ('problem' in u ? u.problem : '');

async function loadCases() {
  const [all, writtenIds] = await Promise.all([loadAllUseCases(), loadWrittenUseCaseIds()]);
  // A few written cases are only a title in the summary file; their own file has the text.
  const written = await Promise.all(all.filter((u) => writtenIds.has(u.id)).map(async (u) => (problemOf(u) ? u : await loadUseCaseById(u.id).catch(() => null) ?? u)));
  return { written, planned: all.filter((u) => !writtenIds.has(u.id)) };
}

function Row({ useCase: u }: { useCase: AnyUseCase }) {
  const decides = PERSON_DECIDES[u.id];
  return (
    <li className="ab-row" data-vertical="usecases">
      <div className="aa-light ab-thumb ab-flow"><Flow steps={flowOf(u)} /></div>
      <div>
        <p className="ab-label">{VERTICAL_LABEL[u.vertical] ?? u.vertical}</p>
        <h3><Link to={`/usecases/${u.id}`}>{u.title}</Link></h3>
        {problemOf(u) && <p className="ab-clamp">{problemOf(u)}</p>}
        {decides && <p className="ab-person">A person decides at step {decides.join(' and ')}</p>}
      </div>
    </li>
  );
}

function Filter({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <label>{label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">All</option>
        {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </label>
  );
}

const byName = (a: [string, string], b: [string, string]) => a[1].localeCompare(b[1]);

export default function UseCasesCatalog() {
  const [cases, setCases] = useState<Awaited<ReturnType<typeof loadCases>> | null>(null);
  const [failed, setFailed] = useState(false);
  const [params, setParams] = useSearchParams();
  const industry = params.get('industry') ?? '';
  const pattern = params.get('pattern') ?? '';

  useMeta({
    title: 'Enterprise AI use cases',
    description: 'Worked designs for AI agents in real companies: the problem, the architecture, each step, who decides, and where it fails.',
  });

  useEffect(() => { loadCases().then(setCases).catch(() => setFailed(true)); }, []);

  if (!cases) return <SiteShell section="/usecases"><PageMessage>{failed ? 'The use cases didn’t load. Check your connection and reload the page.' : 'Loading the use cases…'}</PageMessage></SiteShell>;

  const set = (key: string, value: string) => setParams((p) => { if (value) p.set(key, value); else p.delete(key); return p; }, { replace: true, preventScrollReset: true });
  const shown = cases.written.filter((u) => (!industry || u.vertical === industry) && (!pattern || u.patterns.includes(pattern)));
  const industries = [...new Set(cases.written.map((u) => u.vertical))].map((v): [string, string] => [v, VERTICAL_LABEL[v] ?? v]).sort(byName);
  const patterns = Object.entries(PATTERN_LABEL).filter(([p]) => cases.written.some((u) => u.patterns.includes(p))).sort(byName);

  return (
    <SiteShell section="/usecases">
      <div className="aa-wrap ab-head">
        <h1>Start from a design, not a blank page</h1>
        <div>
          <p className="aa-lead">Each one shows the problem, every step, who decides, and where it fails.</p>
          <form onSubmit={(e) => e.preventDefault()} className="ab-filters">
            <Filter label="Industry" value={industry} options={industries} onChange={(v) => set('industry', v)} />
            <Filter label="How it works" value={pattern} options={patterns} onChange={(v) => set('pattern', v)} />
          </form>
        </div>
      </div>
      <div className="aa-wrap ab-list">
        <p className="ab-count" role="status">{shown.length === 0 ? 'No design matches both choices yet.' : `${shown.length} ${shown.length === 1 ? 'design' : 'designs'}`}</p>
        <ul>{shown.map((u) => <Row key={u.id} useCase={u} />)}</ul>
      </div>
      {cases.planned.length > 0 && (
        <div className="aa-wrap ab-topic ab-planned">
          <div><h2>Planned</h2><p>Not written yet. These are the topics on the list.</p></div>
          <ul className="ab-old">{cases.planned.map((u) => <li key={u.id}>{u.title}<span>{VERTICAL_LABEL[u.vertical] ?? u.vertical}</span></li>)}</ul>
        </div>
      )}
      <Section title="Built one of these?" split>
        <Rows items={[
          { title: 'Correct a design, or add yours', text: 'Open an issue on the use cases repository on GitHub.', href: 'https://github.com/ajeetchouksey/ajch_ai_usecases/issues' },
        ]} />
        <p className="ab-source">Topics started from Stack AI’s guide “AI Agents: 100+ Use Cases Transforming Enterprises”.</p>
      </Section>
    </SiteShell>
  );
}
