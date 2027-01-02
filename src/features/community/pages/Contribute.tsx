import { useState, type FormEvent, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, Rows, Section } from '@aaryaai/brand/ui';
import { SiteShell } from '@/features/site/SiteShell';
import { useMeta } from '@/lib/useMeta';

// ── Static exam + domain whitelist ────────────────────────────────────────
// Hardcoded — never derived from URL params or user input (AppSec constraint)
const EXAM_DOMAINS: Record<string, { label: string; domains: { id: number; label: string }[] }> = {
  ccaf: {
    label: 'CCA-F',
    domains: [
      { id: 1, label: 'Domain 1 — Agentic Architecture' },
      { id: 2, label: 'Domain 2 — Claude Code & Configuration' },
      { id: 3, label: 'Domain 3 — Prompt Engineering' },
      { id: 4, label: 'Domain 4 — Tool Design & MCP' },
      { id: 5, label: 'Domain 5 — Context Management' },
    ],
  },
  ab100: {
    label: 'AB-100',
    domains: [
      { id: 1, label: 'Domain 1 — Plan AI Solutions' },
      { id: 2, label: 'Domain 2 — Design Agentic Systems' },
      { id: 3, label: 'Domain 3 — Monitor & Test' },
      { id: 4, label: 'Domain 4 — Lifecycle & Responsible AI' },
    ],
  },
  ghbp: {
    label: 'GitHub Best Practices',
    domains: [
      { id: 1, label: 'Domain 1 — Branch Management' },
      { id: 2, label: 'Domain 2 — Actions & CI/CD' },
      { id: 3, label: 'Domain 3 — Repo Governance' },
    ],
  },
};

const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;

const BLOG_CATEGORIES = ['Agentic AI', 'Prompt Engineering', 'MCP & Tools', 'LLM Architecture', 'DevOps & CI/CD', 'Career & Certs', 'Other'];
const TOOL_CATEGORIES = ['Exam Prep', 'Token / Cost', 'Prompt', 'Context / RAG', 'MCP / Schema', 'Other'];

const REPO = 'ajeetchouksey/ajch_platform';
const ISSUE_URL = `https://github.com/${REPO}/issues/new`;

// ── Opening the issue ─────────────────────────────────────────────────────
// Everything the visitor types is encoded by URLSearchParams; the host and path are fixed.
function openIssue(title: string, body: string, label: string) {
  const params = new URLSearchParams({ title, body, labels: label });
  window.open(`${ISSUE_URL}?${params.toString()}`, '_blank', 'noopener,noreferrer');
}

const cut = (text: string) => `${text.slice(0, 60)}${text.length > 60 ? '…' : ''}`;

// ── Form parts ────────────────────────────────────────────────────────────
interface FieldProps { label: string; hint?: string; value: string; onChange: (v: string) => void; /** Shortest useful answer; 0 means optional. */ min?: number; max?: number; rows?: number; type?: 'text' | 'url'; children?: ReactNode }

/** One question with its label. Pass <option>s for a list, `rows` for a longer answer. */
function Field({ label, hint, value, onChange, min = 0, max, rows, type = 'text', children }: FieldProps) {
  const shared = { value, onChange: (e: { target: { value: string } }) => onChange(e.target.value) };
  const text = { ...shared, required: min > 0, minLength: min || undefined, maxLength: max };
  return (
    <label>
      {label}{!children && min === 0 && ' (optional)'}
      {hint && <span>{hint}</span>}
      {children ? <select {...shared}>{children}</select> : rows ? <textarea rows={rows} {...text} /> : <input type={type} {...text} />}
    </label>
  );
}

const options = (names: readonly string[]) => names.map((n) => <option key={n} value={n}>{n}</option>);

/** The browser checks required answers and their length; spaces alone don't count. */
function Form({ enough, onSend, children }: { enough: boolean; onSend: () => void; children: ReactNode }) {
  const [state, setState] = useState<'' | 'short' | 'sent'>('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (enough) onSend();
    setState(enough ? 'sent' : 'short');
  };
  return (
    <form className="ab-form" onSubmit={submit}>
      {children}
      <div>
        <Button type="submit">Continue on GitHub</Button>
        <p role="status">{state === 'short' ? 'Some answers are too short. Add a little more, then continue.'
          : state === 'sent' ? 'GitHub opened in a new tab with your text filled in. Check it there and submit the issue.'
          : 'GitHub opens with your text filled in. Nothing is sent until you submit it there.'}</p>
      </div>
    </form>
  );
}

// ── Exam question ─────────────────────────────────────────────────────────
interface FormState {
  examId: string;
  domainId: string;
  difficulty: string;
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  answer: '' | '0' | '1' | '2' | '3';
  explanation: string;
  tags: string;
  source: string;
}

const EMPTY: FormState = {
  examId: 'ccaf',
  domainId: '1',
  difficulty: 'medium',
  text: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  answer: '',
  explanation: '',
  tags: '',
  source: '',
};

const ANSWER_LABELS = ['A', 'B', 'C', 'D'];

function buildIssueBody(f: FormState): string {
  const exam = EXAM_DOMAINS[f.examId];
  const domainObj = exam?.domains.find((d) => String(d.id) === f.domainId);
  const optionLines = [f.optionA, f.optionB, f.optionC, f.optionD]
    .map((o, i) => `- **${ANSWER_LABELS[i]})** ${o}`)
    .join('\n');
  const correctLabel = f.answer !== '' ? ANSWER_LABELS[Number(f.answer)] : '?';

  const jsonBlock = f.answer !== ''
    ? `\n<details>\n<summary>JSON snippet</summary>\n\n\`\`\`json\n${JSON.stringify(
        {
          id: '',
          domain: Number(f.domainId),
          text: f.text,
          options: [f.optionA, f.optionB, f.optionC, f.optionD],
          answer: Number(f.answer),
          explanation: f.explanation,
          tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean),
          difficulty: f.difficulty,
        },
        null,
        2
      )}\n\`\`\`\n</details>`
    : '';

  return [
    '## Question Submission',
    '',
    `| Field | Value |`,
    `|---|---|`,
    `| **Exam** | ${exam?.label ?? f.examId} |`,
    `| **Domain** | ${domainObj?.label ?? f.domainId} |`,
    `| **Difficulty** | ${f.difficulty} |`,
    `| **Tags** | ${f.tags || '—'} |`,
    `| **Source** | ${f.source || '—'} |`,
    '',
    '### Question Text',
    '',
    f.text,
    '',
    '### Options',
    '',
    optionLines,
    '',
    '### Correct Answer',
    '',
    `**${correctLabel}** — ${f.explanation}`,
    jsonBlock,
    '',
    '---',
    '',
    '### Checklist',
    '- [ ] Maps to a real domain objective',
    '- [ ] Exactly one unambiguous correct answer',
    '- [ ] Distractors are plausible',
    '- [ ] Explanation includes a source/reference link',
    '- [ ] No copyrighted text reproduced verbatim',
  ].join('\n');
}


function QuestionForm() {
  const [f, setF] = useState<FormState>(EMPTY);
  const set = (k: keyof FormState) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const choices = ['optionA', 'optionB', 'optionC', 'optionD'] as const;
  const enough = f.text.trim().length >= 10 && choices.every((k) => f[k].trim()) && f.answer !== '' && f.explanation.trim().length >= 10;
  const send = () => openIssue(`[Question] ${EXAM_DOMAINS[f.examId]?.label} D${f.domainId} — ${cut(f.text)}`, buildIssueBody(f), 'question-submission');
  return (
    <Form enough={enough} onSend={send}>
      <div className="ab-pair">
        {/* A new exam starts at its first domain. */}
        <Field label="Exam" value={f.examId} onChange={(id) => setF((p) => ({ ...p, examId: id, domainId: String(EXAM_DOMAINS[id]?.domains[0]?.id ?? 1) }))}>
          {Object.entries(EXAM_DOMAINS).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
        </Field>
        <Field label="Domain" value={f.domainId} onChange={set('domainId')}>
          {EXAM_DOMAINS[f.examId].domains.map((d) => <option key={d.id} value={String(d.id)}>{d.label}</option>)}
        </Field>
      </div>
      <Field label="Difficulty" value={f.difficulty} onChange={set('difficulty')}>{options(DIFFICULTIES)}</Field>
      <Field label="Question" rows={3} min={10} value={f.text} onChange={set('text')} />
      <fieldset className="ab-answers">
        <legend>Answers</legend>
        <p>Write four, and mark the correct one.</p>
        {choices.map((k, i) => (
          <div key={k}>
            <input type="radio" name="correct" required value={String(i)} checked={f.answer === String(i)} onChange={() => set('answer')(String(i))} aria-label={`${ANSWER_LABELS[i]} is correct`} />
            <input type="text" required value={f[k]} onChange={(e) => set(k)(e.target.value)} aria-label={`Answer ${ANSWER_LABELS[i]}`} placeholder={ANSWER_LABELS[i]} />
          </div>
        ))}
      </fieldset>
      <Field label="Explanation" hint="Why the correct answer is right, and why each other one is wrong." rows={4} min={10} value={f.explanation} onChange={set('explanation')} />
      <div className="ab-pair">
        <Field label="Tags" hint="Separated by commas." value={f.tags} onChange={set('tags')} />
        <Field label="Source" hint="A link to the official documentation." type="url" value={f.source} onChange={set('source')} />
      </div>
    </Form>
  );
}

// ── Article ───────────────────────────────────────────────────────────────
interface BlogRequest {
  title: string; category: string; summary: string; audience: string; whyNow: string; references: string;
}
const EMPTY_BR: BlogRequest = { title: '', category: BLOG_CATEGORIES[0], summary: '', audience: '', whyNow: '', references: '' };

function ArticleForm() {
  const [f, setF] = useState<BlogRequest>(EMPTY_BR);
  const set = (k: keyof BlogRequest) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const enough = f.title.trim().length >= 10 && f.summary.trim().length >= 50 && f.audience.trim().length >= 5 && f.whyNow.trim().length >= 20;
  function send() {
    const body = [
      '## Blog Post Request', '',
      '| Field | Value |', '|---|---|',
      `| **Proposed Title** | ${f.title} |`,
      `| **Category** | ${f.category} |`,
      '', '### Summary', '', f.summary,
      '', '### Target Audience', '', f.audience,
      '', '### Why Now', '', f.whyNow,
      ...(f.references ? ['', '### References', '', f.references] : []),
      '', '---', '',
      '**Maintainer checklist:**',
      '- [ ] Topic not covered by existing posts',
      '- [ ] Fits platform content scope',
      '- [ ] Add label `status:approved` to approve — contributor will be guided to create a branch in the blog repo',
    ].join('\n');
    openIssue(`[Blog Request] ${f.title}`, body, 'contribution-request');
  }
  return (
    <Form enough={enough} onSend={send}>
      <Field label="Working title" min={10} max={120} value={f.title} onChange={set('title')} />
      <div className="ab-pair">
        <Field label="Topic" value={f.category} onChange={set('category')}>{options(BLOG_CATEGORIES)}</Field>
        <Field label="Who is it for?" min={5} max={200} value={f.audience} onChange={set('audience')} />
      </div>
      <Field label="Summary" hint="The main points, and what the reader takes away. At least 50 characters." rows={5} min={50} max={1000} value={f.summary} onChange={set('summary')} />
      <Field label="Why now?" hint="What does it add to the articles that are already here?" rows={3} min={20} max={500} value={f.whyNow} onChange={set('whyNow')} />
      <Field label="References" hint="Links or papers you’ll build on." max={500} value={f.references} onChange={set('references')} />
    </Form>
  );
}

// ── Tool ──────────────────────────────────────────────────────────────────
interface ToolIdea { name: string; category: string; problem: string; description: string; techNotes: string; references: string; }
const EMPTY_T: ToolIdea = { name: '', category: TOOL_CATEGORIES[0], problem: '', description: '', techNotes: '', references: '' };

function ToolForm() {
  const [f, setF] = useState<ToolIdea>(EMPTY_T);
  const set = (k: keyof ToolIdea) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  function send() {
    const body = [
      '## Tool Suggestion', '',
      '| Field | Value |', '|---|---|',
      `| **Tool Name** | ${f.name} |`, `| **Category** | ${f.category} |`, '',
      '### Problem it solves', '', f.problem, '',
      f.description ? `### How it works\n\n${f.description}\n` : '',
      f.techNotes ? `### Technical Notes\n\n${f.techNotes}\n` : '',
      f.references ? `### References / Similar tools\n\n${f.references}\n` : '',
      '---',
      '- [ ] Useful to AI practitioners / cert learners on this platform',
      '- [ ] Not a duplicate of an existing tool',
      '- [ ] Technical feasibility considered',
    ].join('\n');
    openIssue(`[Tool] ${f.name} — ${f.problem.slice(0, 60)}`, body, 'tool-suggestion');
  }
  return (
    <Form enough={f.name.trim().length >= 3 && f.problem.trim().length >= 20} onSend={send}>
      <div className="ab-pair">
        <Field label="Name" min={3} value={f.name} onChange={set('name')} />
        <Field label="Topic" value={f.category} onChange={set('category')}>{options(TOOL_CATEGORIES)}</Field>
      </div>
      <Field label="What problem does it solve?" rows={3} min={20} value={f.problem} onChange={set('problem')} />
      <Field label="How should it work?" rows={3} value={f.description} onChange={set('description')} />
      <Field label="Technical notes" hint="APIs or libraries it could use." rows={2} value={f.techNotes} onChange={set('techNotes')} />
      <Field label="Similar tools" rows={2} value={f.references} onChange={set('references')} />
    </Form>
  );
}

// ── Exam ──────────────────────────────────────────────────────────────────
const CERT_BODIES = ['Anthropic', 'GitHub', 'OpenAI', 'Microsoft', 'Google', 'AWS', 'Hashicorp', 'Linux Foundation', 'Other'];
interface ExamIdea { name: string; certBody: string; examUrl: string; rationale: string; domains: string; references: string; }
const EMPTY_C: ExamIdea = { name: '', certBody: CERT_BODIES[0], examUrl: '', rationale: '', domains: '', references: '' };

function ExamForm() {
  const [f, setF] = useState<ExamIdea>(EMPTY_C);
  const set = (k: keyof ExamIdea) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  function send() {
    const body = [
      '## New Course / Exam Proposal', '',
      `| Field | Value |`, `|---|---|`,
      `| **Exam Name** | ${f.name} |`,
      `| **Certification Body** | ${f.certBody} |`,
      `| **Official URL** | ${f.examUrl} |`, '',
      '### Why this certification matters', '', f.rationale, '',
      f.domains ? `### Domain / Topic Outline\n\n${f.domains}\n` : '',
      f.references ? `### References\n\n${f.references}\n` : '',
      '---',
      '- [ ] Official exam page confirmed to exist',
      '- [ ] Audience overlap with current platform users',
      '- [ ] At least one contributor willing to draft initial content',
    ].join('\n');
    openIssue(`[Course] ${f.name} — ${f.certBody}`, body, 'course-proposal');
  }
  return (
    <Form enough={f.name.trim().length >= 5 && f.examUrl.trim().startsWith('https://') && f.rationale.trim().length >= 50} onSend={send}>
      <Field label="Exam" min={5} value={f.name} onChange={set('name')} />
      <div className="ab-pair">
        <Field label="Offered by" value={f.certBody} onChange={set('certBody')}>{options(CERT_BODIES)}</Field>
        <Field label="Official exam page" hint="Starts with https://" type="url" min={9} value={f.examUrl} onChange={set('examUrl')} />
      </div>
      <Field label="Who should take it, and why?" hint="At least 50 characters." rows={4} min={50} value={f.rationale} onChange={set('rationale')} />
      <Field label="Topics in the exam" rows={3} value={f.domains} onChange={set('domains')} />
      <Field label="Study guides" rows={2} value={f.references} onChange={set('references')} />
    </Form>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────
const KINDS = [
  { id: 'question', label: 'An exam question', Form: QuestionForm },
  { id: 'article', label: 'An article', Form: ArticleForm },
  { id: 'tool', label: 'A tool', Form: ToolForm },
  { id: 'exam', label: 'A new exam', Form: ExamForm },
];

export default function Contribute() {
  const [params, setParams] = useSearchParams();
  // /contribute?type=tool opens that form.
  const kind = KINDS.find((k) => k.id === params.get('type')) ?? KINDS[0];
  useMeta({ title: 'Contribute', description: 'Suggest an exam question, an article, a tool or a new exam for AaryaAI. You need a GitHub account.' });
  return (
    <SiteShell section="/contribute">
      <div className="aa-wrap ab-head ab-head-plain">
        <h1>Add something you know</h1>
        <p className="aa-lead">Suggest a question, an article, a tool or a new exam. Your suggestion becomes an issue on GitHub, so you need a GitHub account to send it.</p>
      </div>
      <div className="aa-wrap ab-contribute">
        <fieldset className="ab-choice ab-form">
          <legend>What do you want to suggest?</legend>
          {KINDS.map((k) => (
            <label key={k.id}><input type="radio" name="kind" checked={kind === k} onChange={() => setParams({ type: k.id }, { replace: true })} />{k.label}</label>
          ))}
        </fieldset>
        <kind.Form key={kind.id} />
      </div>
      <Section title="What happens next" split>
        <Rows items={[
          { title: 'Your suggestion is read', text: 'Ajeet decides what goes on the site, and answers on the issue.' },
          { title: 'You can write it yourself', text: 'The contribution guide explains how to open a pull request.', href: `https://github.com/${REPO}/blob/main/.github/CONTRIBUTING.md` },
        ]} />
      </Section>
    </SiteShell>
  );
}
