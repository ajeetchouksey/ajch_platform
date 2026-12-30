import { ContentFeedback } from '@/components/ContentFeedback';
import { LightComments } from '@/components/LightComments';
import { useEffect, useState, lazy, Suspense } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  BookOpen,
  MessageSquare,
  ChevronRight,
  GitGraph,
  Layers,
  Cpu,
  AlertTriangle,
  TrendingUp,
  Plug,
} from 'lucide-react';
import {
  loadUseCaseById,
  type AnyUseCase,
  type FeaturedUseCase,
} from '@/lib/content-loader';
import { useMeta } from '@/lib/useMeta';
import { useRelationships } from '@/lib/useRelationships';
import { GlassCard, Badge, SectionHeader, ContentMeta } from '@/components/ui';
import { applyHighlighting, KeywordHighlightToggle } from '@/components/KeywordHighlight';
import ComputedRelatedList from '@/components/ComputedRelatedList';
const MermaidDiagram = lazy(() => import('@/components/MermaidDiagram'));
import {
  PATTERN_LABEL,
  PATTERN_BADGE,
  VERTICAL_LABEL,
  VERTICAL_ACCENT,
} from '../usecases-constants';

function isFeatured(u: AnyUseCase): u is FeaturedUseCase {
  return 'problem' in u;
}

export default function UseCaseDetail() {
  const { id } = useParams<{ id: string }>();
  const [uc, setUc] = useState<AnyUseCase | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [highlightEnabled, setHighlightEnabled] = useState(true);
  const computedRelated = useRelationships(id ? `usecase/${id}` : undefined);

  useEffect(() => {
    if (!id) return;
    loadUseCaseById(id)
      .then((u) => {
        if (!u) setError('Use case not found.');
        else setUc(u);
      })
      .catch(() => setError('Could not load use case.'));
  }, [id]);

  useMeta({
    title: uc ? `${uc.title} · AI Use Cases · Aarya` : 'AI Use Cases · Aarya',
    description:
      uc && isFeatured(uc)
        ? (uc as FeaturedUseCase).problem
        : 'Enterprise AI use case from Aarya — My AI Learning Hub.',
    noindex: uc !== null && !isFeatured(uc), // planned, not written yet
  });

  if (error) {
    return (
      <div className="max-w-5xl xl:max-w-6xl mx-auto px-4 py-16 text-center">
        <p className="text-rose-300 text-sm">{error}</p>
        <Link to="/usecases" className="mt-4 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200">
          <ArrowLeft size={12} /> Back to Use Cases
        </Link>
      </div>
    );
  }

  if (!uc) {
    return (
      <div className="max-w-5xl xl:max-w-6xl mx-auto px-4 sm:px-6 py-10 animate-pulse">
        <div className="h-3 w-24 rounded bg-slate-800 mb-8" />
        <div className="flex gap-2 mb-3">
          <div className="h-5 w-20 rounded-full bg-slate-800" />
          <div className="h-5 w-16 rounded-full bg-slate-800" />
        </div>
        <div className="h-7 w-2/3 rounded bg-slate-800 mb-6" />
        <div className="rounded-xl border border-slate-800 p-6 space-y-3 mb-6">
          <div className="h-3 w-16 rounded bg-slate-800" />
          <div className="h-4 w-full rounded bg-slate-800" />
          <div className="h-4 w-5/6 rounded bg-slate-800" />
          <div className="h-3 w-16 rounded bg-slate-800 mt-4" />
          <div className="h-4 w-full rounded bg-slate-800" />
          <div className="h-4 w-4/5 rounded bg-slate-800" />
        </div>
        <div className="h-4 w-32 rounded bg-slate-800 mb-3" />
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-3">
              <div className="h-5 w-5 rounded-full bg-slate-800 shrink-0" />
              <div className="h-4 rounded bg-slate-800 flex-1" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const featured = isFeatured(uc) ? uc : null;
  const accent = VERTICAL_ACCENT[uc.vertical] ?? 'slate';

  return (
    <div className="max-w-5xl xl:max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Back link */}
      <Link
        to="/usecases"
        className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 mb-6 transition-colors"
      >
        <ArrowLeft size={12} /> All Use Cases
      </Link>

      {/* Header */}
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <Badge
          label={VERTICAL_LABEL[uc.vertical] ?? uc.vertical}
          variant={accent}
          size="xs"
          uppercase
        />
        {uc.patterns.map((p) => (
          <Badge
            key={p}
            label={PATTERN_LABEL[p] ?? p}
            variant={PATTERN_BADGE[p] ?? 'slate'}
            size="xs"
          />
        ))}
        <KeywordHighlightToggle
          enabled={highlightEnabled}
          onToggle={() => setHighlightEnabled((v) => !v)}
        />
      </div>

      <SectionHeader
        title={uc.title}
        as="h1"
        className="mb-6"
      />

      {/*
        Provenance line — sourced only from the narrowed `featured` object
        (FeaturedUseCase | null), never from raw `uc`, since CatalogUseCase
        has no publishedDate/updatedDate fields. Renders nothing (ContentMeta
        returns null) for all use cases that don't yet populate these fields.
      */}
      {featured && (featured.publishedDate || featured.updatedDate) && (
        <ContentMeta
          publishedLabel={
            featured.publishedDate
              ? `Published ${new Date(featured.publishedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}`
              : undefined
          }
          updatedLabel={
            featured.updatedDate
              ? `Updated ${new Date(featured.updatedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}`
              : undefined
          }
          className="mb-6"
        />
      )}

      {/* Featured content — 2-col at xl+ */}
      {featured && (
        <div className="flex flex-col xl:flex-row gap-6 xl:gap-8 items-start">
          {/* ── Left: main content ── */}
          <div className="w-full flex-1 min-w-0 space-y-6">
          {/* Problem / Solution / Who */}
          <GlassCard accent={accent} border="border-slate-700/40" className="p-6">
            <div className="space-y-4">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Problem</p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {highlightEnabled ? applyHighlighting(featured.problem) : featured.problem}
                </p>
              </div>

              {featured.solution && (
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Solution</p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {highlightEnabled ? applyHighlighting(featured.solution) : featured.solution}
                  </p>
                </div>
              )}

              {featured.whoItsFor && (
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Who It's For</p>
                  <p className="text-sm text-slate-400">
                    {highlightEnabled ? applyHighlighting(featured.whoItsFor) : featured.whoItsFor}
                  </p>
                </div>
              )}
            </div>
          </GlassCard>

          {/* Workflow steps */}
          {featured.workflowSteps && featured.workflowSteps.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                <CheckCircle2 size={14} className="text-blue-400" />
                Workflow Steps
              </h2>
              <ol className="space-y-2">
                {featured.workflowSteps.map((step, i) => (
                  <li key={i} className="flex gap-3 text-sm text-slate-300">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-800 border border-slate-700 text-[10px] font-semibold text-slate-400 inline-flex items-center justify-center mt-0.5">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">
                      {highlightEnabled ? applyHighlighting(step) : step}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Architecture diagram */}
          {featured.mermaidDiagram && (
            <div>
              <h2 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                <GitGraph size={14} className="text-violet-400" />
                Architecture Diagram
              </h2>
              <GlassCard accent="violet" border="border-slate-700/40" className="p-4">
                <Suspense fallback={
                  <div className="rounded-xl border border-violet-900/20 bg-slate-900/50 flex items-center justify-center" style={{ minHeight: '180px' }}>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <span className="w-3 h-3 rounded-full border-2 border-violet-600/40 border-t-violet-400 animate-spin" />
                      Loading diagram…
                    </div>
                  </div>
                }>
                  <MermaidDiagram chart={featured.mermaidDiagram} caption={featured.mermaidDiagramCaption} />
                </Suspense>
              </GlassCard>
              {featured.architectureNotes && (
                <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                  {highlightEnabled ? applyHighlighting(featured.architectureNotes) : featured.architectureNotes}
                </p>
              )}
            </div>
          )}

          {/* Key insights */}
          {featured.keyInsights && (
            <GlassCard
              accent="amber"
              border="border-amber-500/20"
              className="p-5"
            >
              <div className="flex gap-3">
                <Lightbulb size={15} className="text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-amber-500/80 mb-1">Key Insight</p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {highlightEnabled ? applyHighlighting(featured.keyInsights) : featured.keyInsights}
                  </p>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Scaling considerations */}
          {featured.scalingConsiderations && featured.scalingConsiderations.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                <TrendingUp size={14} className="text-emerald-400" />
                Scaling Considerations
              </h2>
              <ul className="space-y-2">
                {featured.scalingConsiderations.map((c, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500/60 shrink-0" />
                    {highlightEnabled ? applyHighlighting(c) : c}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Failure modes */}
          {featured.failureModes && featured.failureModes.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                <AlertTriangle size={14} className="text-rose-400" />
                Failure Modes &amp; Mitigations
              </h2>
              <div className="space-y-3">
                {featured.failureModes.map((fm, i) => (
                  <div key={i}
                    className="rounded-xl p-4"
                    style={{ background: 'rgba(15,23,42,0.70)', border: '1px solid rgba(251,113,133,0.15)' }}>
                    <p className="text-[11px] font-semibold text-rose-300 mb-1.5 flex items-center gap-1.5">
                      <AlertTriangle size={11} className="shrink-0" /> {fm.mode}
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      <span className="text-emerald-400 font-semibold">Mitigation: </span>
                      {highlightEnabled ? applyHighlighting(fm.mitigation) : fm.mitigation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          </div>{/* end left */}

          {/* ── Right sidebar ── */}
          <div className="w-full xl:w-72 2xl:w-80 shrink-0 space-y-5 xl:sticky xl:top-4 self-start">

          {/* Feedback — replaces the old star bookmark */}
          <ContentFeedback contentId={`usecase-${id ?? ''}`} compact />

          {/* Tech stack */}
          {featured.techStack && featured.techStack.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                <Cpu size={14} className="text-sky-400" />
                Tech Stack
              </h2>
              <div className="space-y-3">
                {featured.techStack.map((cat) => (
                  <div key={cat.category}>
                    <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">{cat.category}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.tools.map((tool) => (
                        <span key={tool}
                          className="inline-block px-2.5 py-1 rounded-lg text-[11px] font-medium text-sky-300"
                          style={{ background: 'rgba(56,189,248,0.08)', border: '1px solid rgba(56,189,248,0.20)' }}>
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Integrations */}
          {featured.integrations && featured.integrations.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                <Plug size={14} className="text-violet-400" />
                System Integrations
              </h2>
              <div className="space-y-2">
                {featured.integrations.map((intg) => (
                  <div key={intg.system}
                    className="rounded-xl p-3"
                    style={{ background: 'rgba(15,23,42,0.70)', border: '1px solid rgba(71,85,105,0.25)' }}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-slate-200">{intg.system}</span>
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full"
                        style={{
                          color: intg.type === 'Write' ? '#34d399' : intg.type === 'Read' ? '#38bdf8' : intg.type === 'HITL' ? '#fb923c' : intg.type === 'Trigger' ? '#a78bfa' : '#94a3b8',
                          background: intg.type === 'Write' ? 'rgba(52,211,153,0.12)' : intg.type === 'Read' ? 'rgba(56,189,248,0.12)' : intg.type === 'HITL' ? 'rgba(251,146,60,0.12)' : intg.type === 'Trigger' ? 'rgba(167,139,250,0.12)' : 'rgba(71,85,105,0.15)',
                        }}>
                        {intg.type}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      {highlightEnabled ? applyHighlighting(intg.note) : intg.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Related exams */}
          {featured.relatedExams && featured.relatedExams.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                <BookOpen size={14} className="text-violet-400" />
                Related Exam Domains
              </h2>
              <div className="space-y-2">
                {featured.relatedExams.map((re, i) => (
                  <Link
                    key={i}
                    to={`/skillup/${re.exam}`}
                    className="flex items-start gap-3 group"
                  >
                    <GlassCard
                      accent="violet"
                      border="border-slate-700/40"
                      className="p-3 w-full transition-colors group-hover:border-violet-500/40"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 mb-1">
                            <Badge label={re.exam.toUpperCase()} variant="violet" size="xs" uppercase />
                            <span className="text-[10px] text-slate-500">Domain {re.domain}</span>
                          </div>
                          <p className="text-xs text-slate-400 leading-relaxed">{re.why}</p>
                        </div>
                        <ChevronRight size={12} className="text-slate-600 group-hover:text-violet-400 mt-1 flex-shrink-0 transition-colors" />
                      </div>
                    </GlassCard>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Computed cross-vertical relationships — see ComputedRelatedList */}
          <ComputedRelatedList edges={computedRelated} />

          {/* Related interview questions */}
          {featured.relatedInterviewQs && featured.relatedInterviewQs.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                <MessageSquare size={14} className="text-blue-400" />
                Related Interview Questions
              </h2>
              <div className="flex flex-wrap gap-2">
                {featured.relatedInterviewQs.map((qid) => (
                  <Link
                    key={qid}
                    to={`/roleprep/q/${qid}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/60 text-xs text-slate-300 hover:border-blue-500/40 hover:text-blue-300 transition-colors"
                  >
                    {qid}
                    <ChevronRight size={11} />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Related use cases */}
          {featured.relatedUseCases && featured.relatedUseCases.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                <Layers size={14} className="text-emerald-400" />
                Related Use Cases
              </h2>
              <div className="space-y-2">
                {featured.relatedUseCases.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/usecases/${rel.id}`}
                    className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-emerald-500/40 hover:bg-slate-800/80 transition-all group"
                  >
                    <ChevronRight size={13} className="text-emerald-400 mt-0.5 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-200 leading-snug">{rel.label}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{rel.vertical}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          </div>{/* end right sidebar */}
        </div>
      )}

      {/* IDEA-0009 Phase 2 — non-GitHub comment layer, closes the zero-discussion-channel gap */}
      <LightComments contentId={`usecase-${id ?? ''}`} />

      {/* Catalog-only fallback */}
      {!featured && (
        <GlassCard accent={accent} border="border-slate-700/40" className="p-6">
          <p className="text-sm text-slate-400">
            This use case is planned. The full write-up isn’t published yet.
          </p>
          <Link
            to="/usecases"
            className="mt-4 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft size={11} /> Browse all use cases
          </Link>
        </GlassCard>
      )}

      {/* Source attribution */}
      <p className="mt-10 text-xs text-slate-600">
        Source: Stack AI — AI Agents: 100+ Use Cases Transforming Enterprises
      </p>
    </div>
  );
}
