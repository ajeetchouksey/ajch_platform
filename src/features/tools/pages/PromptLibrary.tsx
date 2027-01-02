import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Check, X, ExternalLink, Search } from 'lucide-react';
import rawTemplates from '@/data/prompt-templates.json';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Example {
  input: string;
  output: string;
}

interface PromptTemplate {
  id: string;
  label: string;
  description: string;
  role: string;
  persona: string;
  context?: string;
  constraints: string[];
  outputFormat: string;
  tone: string;
  chainOfThought?: boolean;
  prefill?: string;
  examples: Example[];
}

const TEMPLATES = rawTemplates as PromptTemplate[];

// ─── Assembler (mirrors SystemPromptBuilder) ──────────────────────────────────

function assemblePrompt(t: PromptTemplate): string {
  const parts: string[] = [];

  if (t.role || t.persona) {
    const body = t.role && t.persona
      ? `You are ${t.role}. ${t.persona}`
      : t.role ? `You are ${t.role}.` : t.persona;
    parts.push(`<role>\n${body}\n</role>`);
  }

  if (t.context?.trim()) {
    parts.push(`<context>\n${t.context.trim()}\n</context>`);
  }

  const cs = t.constraints.filter(c => c.trim());
  if (cs.length > 0) {
    parts.push(`<constraints>\n${cs.map(c => `- ${c}`).join('\n')}\n</constraints>`);
  }

  if (t.outputFormat?.trim()) {
    parts.push(`<output_format>\n${t.outputFormat.trim()}\n</output_format>`);
  }

  if (t.tone && t.tone !== 'neutral') {
    parts.push(`<tone>${t.tone.charAt(0).toUpperCase() + t.tone.slice(1)}</tone>`);
  }

  if (t.chainOfThought) {
    parts.push(
      `<thinking_mode>\nBefore responding, think through the problem step by step inside <thinking> tags.\nOnly output your final answer outside the tags.\n</thinking_mode>`,
    );
  }

  if (t.examples?.some(e => e.input.trim() || e.output.trim())) {
    const exBlocks = t.examples
      .filter(e => e.input.trim() || e.output.trim())
      .map(e => `  <example>\n    <human>${e.input}</human>\n    <assistant>${e.output}</assistant>\n  </example>`)
      .join('\n');
    parts.push(`<examples>\n${exBlocks}\n</examples>`);
  }

  let result = parts.join('\n\n');
  if (t.prefill?.trim()) {
    result += `\n\n${'─'.repeat(56)}\nPREFILL — start your first assistant turn with this text:\n${t.prefill.trim()}`;
  }
  return result || '(no content — all fields are empty)';
}

function ToneBadge({ tone }: { tone: string }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold"
      style={{ background: 'var(--t-on)', color: 'var(--t-main-ink)' }}>
      {tone}
    </span>
  );
}

// ─── Copy button ──────────────────────────────────────────────────────────────

function CopyBtn({ text, size = 'sm' }: { text: string; size?: 'xs' | 'sm' }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const px = size === 'xs' ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-xs';
  return (
    <button
      onClick={copy}
      className={`flex items-center gap-1.5 ${px} rounded-lg font-medium transition-all
        bg-slate-700/60 hover:bg-slate-700 border border-slate-600/40 text-slate-300 hover:text-slate-200`}
    >
      {copied
        ? <><Check size={11} className="text-emerald-400" /> Copied</>
        : <><Copy size={11} /> Copy prompt</>}
    </button>
  );
}

// ─── Detail modal ─────────────────────────────────────────────────────────────

function TemplateModal({ tpl, onClose }: { tpl: PromptTemplate; onClose: () => void }) {
  const assembled = useMemo(() => assemblePrompt(tpl), [tpl]);

  return (
    <dialog
      ref={el => { if (el && !el.open) el.showModal(); }}
      aria-label={tpl.label}
      onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
        <div className="flex items-center justify-between px-5 py-3.5"
          style={{ borderBottom: '1px solid var(--aa-line)' }}>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-slate-200">{tpl.label}</span>
            <ToneBadge tone={tpl.tone} />
          </div>
          <div className="flex items-center gap-2">
            <Link
              to={`/tools/system-prompt-builder`}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold
                text-violet-400 hover:text-violet-300 transition-colors"
              title="Open in System Prompt Builder"
            >
              <ExternalLink size={11} /> Open in Builder
            </Link>
            <button onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-700/60 transition-all">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <p className="text-xs text-slate-400">{tpl.description}</p>

          {/* Metadata pills */}
          <div className="flex flex-wrap gap-2 text-xs">
            {tpl.chainOfThought && (
              <span className="px-2 py-0.5 rounded-md bg-violet-500/10 border border-violet-500/20 text-violet-300 font-semibold">
                Chain-of-Thought
              </span>
            )}
            {tpl.prefill && (
              <span className="px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-300 font-semibold">
                Prefill: {tpl.prefill.slice(0, 20)}{tpl.prefill.length > 20 ? '…' : ''}
              </span>
            )}
            {tpl.examples?.length > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-semibold">
                {tpl.examples.length} example{tpl.examples.length > 1 ? 's' : ''}
              </span>
            )}
            {tpl.constraints?.length > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-300 font-semibold">
                {tpl.constraints.length} constraint{tpl.constraints.length > 1 ? 's' : ''}
              </span>
            )}
          </div>

          {/* Assembled prompt */}
          <div className="rounded-xl overflow-hidden"
            style={{ border: '1px solid var(--aa-line)' }}>
            <div className="flex items-center justify-between px-3 py-2"
              style={{ background: 'var(--aa-soft)', borderBottom: '1px solid var(--aa-line)' }}>
              <span className="text-xs font-mono font-semibold text-slate-500">assembled system prompt</span>
              <CopyBtn text={assembled} size="xs" />
            </div>
            <pre className="p-4 text-xs font-mono text-slate-300 whitespace-pre-wrap leading-relaxed overflow-x-auto"
              style={{ background: 'var(--aa-soft)' }}>
              {assembled}
            </pre>
          </div>
        </div>
    </dialog>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const ALL_TONES = ['all', ...Array.from(new Set(TEMPLATES.map(t => t.tone).filter(Boolean)))];

export default function PromptLibrary() {
  const [search, setSearch]   = useState('');
  const [tone, setTone]       = useState('all');
  const [selected, setSelected] = useState<PromptTemplate | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return TEMPLATES.filter(t => {
      if (t.id === 'blank') return false; // hide blank template
      const matchTone  = tone === 'all' || t.tone === tone;
      const matchQuery = !q
        || t.label.toLowerCase().includes(q)
        || t.description.toLowerCase().includes(q)
        || t.role.toLowerCase().includes(q)
        || t.tone.toLowerCase().includes(q);
      return matchTone && matchQuery;
    });
  }, [search, tone]);

  return (
    <>
      <div className="space-y-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            <input
              type="search"
              placeholder="Search templates…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-xl bg-slate-800/60 border border-slate-700/50 pl-9 pr-4 py-2.5 text-sm
                text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-violet-500/50 transition-colors"
            />
          </div>
          {/* Tone filter */}
          <div className="flex flex-wrap gap-1.5">
            {ALL_TONES.map(t => (
                <button
                  key={t}
                  onClick={() => setTone(t)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
                  aria-pressed={tone === t}
                  style={tone === t ? { background: 'var(--t-on)', border: '1px solid var(--t-main)', color: 'var(--t-main-ink)' } : { background: 'var(--aa-paper)', border: '1px solid var(--aa-control)', color: 'var(--aa-ink-2)' }}
                >
                  {t}
                </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <p className="text-sm text-slate-600 italic py-8 text-center">No templates match your filters.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(tpl => {
              const assembled = assemblePrompt(tpl);
              return (
                <div
                  key={tpl.id}
                  className="rounded-2xl p-4 flex flex-col gap-3 cursor-pointer transition-all duration-150
                     "
                  style={{
                    background: 'var(--aa-soft)',
                    border: '1px solid var(--aa-line)',
                  }}
                  onClick={() => setSelected(tpl)}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-sm font-semibold text-slate-200 leading-tight">{tpl.label}</p>
                      <ToneBadge tone={tpl.tone} />
                    </div>
                    <p className="text-xs text-slate-500 leading-snug">{tpl.description}</p>
                  </div>

                  {/* Meta pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {tpl.chainOfThought && (
                      <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-violet-500/10 border border-violet-500/20 text-violet-400">CoT</span>
                    )}
                    {tpl.prefill && (
                      <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-blue-500/10 border border-blue-500/20 text-blue-400">prefill</span>
                    )}
                    {tpl.examples?.length > 0 && (
                      <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                        {tpl.examples.length}× examples
                      </span>
                    )}
                    {tpl.constraints?.length > 0 && (
                      <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-amber-500/10 border border-amber-500/20 text-amber-400">
                        {tpl.constraints.length} rules
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-1 mt-auto border-t border-slate-700/30">
                    <button
                      onClick={e => { e.stopPropagation(); setSelected(tpl); }}
                      className="flex-1 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200
                        hover:bg-slate-700/60 transition-all text-center border border-slate-700/30 hover:border-slate-600/50"
                    >
                      Preview
                    </button>
                    <span onClick={e => e.stopPropagation()}>
                      <CopyBtn text={assembled} size="xs" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {selected && (
        <TemplateModal tpl={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
