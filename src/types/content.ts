// ── Exam Registry ─────────────────────────────────────────────────────────
export interface DomainConfig {
  id: number;
  title: string;
  weight: number;
  color: string;      // Tailwind bg class, e.g. "bg-violet-600"
  notesFile: string;  // e.g. "content/skillup/ab100/notes/ab100-d1-....md" (resolved via content-manifest.ts)
  // Aggregated + alias-resolved from this domain's own questions' tags (see
  // scripts/backfill-taxonomy-ids.mjs's skillup mode) — this, not an
  // exam-wide tag set, is what the relationship engine scores against, so
  // an exam covering many subtopics doesn't collapse into one noisy match.
  taxonomyIds?: string[];
}

export interface ExamResource {
  label: string;
  url: string;
}

export type ContentLevel = '101' | '201' | '301' | '401';

export type ContentType = 'mcq' | 'notes' | 'scenario' | 'flashcard' | 'lab';

// CSS values for exam card styling — stored in index.json, not hardcoded in TS
export interface ExamPalette {
  color: string;
  bg: string;
  border: string;
  glow: string;
  btn: string;
}

export interface ContentChangelog {
  version: string;
  date: string;
  type: 'major' | 'minor' | 'patch';
  summary: string;
}

export interface ExamConfig {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  provider: string;
  palette: ExamPalette;
  contentVersion: string;
  contentUpdatedAt: string;
  contentLevel?: ContentLevel;
  schemaVersion?: string;
  questions: number;
  duration: string;
  passScore: string;
  passThreshold: number;
  available: boolean;
  accentColor: string;
  colorScheme: string;   // key into EXAM_SCHEMES for sidebar/nav Tailwind classes
  contentTypes?: ContentType[];
  domains: DomainConfig[];
  questionFiles: string[];
  scenarioFiles: string[];
  resources: ExamResource[];
  changelog?: ContentChangelog[];
  /** Set when a track is retired: it leaves the catalog but stays reachable by URL. */
  deprecatedAt?: string;
  /** Id of the track that replaces a retired one (shown as a notice on its pages). */
  supersededBy?: string;
  prerequisites?: string[];
  /** Official study-guide objectives → question IDs (ajch_skillup task-statements.json). */
  taskStatementsFile?: string;
  // ── Skill Tracks (IDEA-0016) ────────────────────────────────────────────
  // A registry entry with kind: "skill-track" is a tool/framework mastery
  // track, not a real certification — it omits questions/duration/passScore/
  // passThreshold/examCode entirely (no fabricated exam metadata) and carries
  // modules/practiceBank instead. Absent kind ⇒ "exam" (today's 9 entries
  // need zero edits). Consumers must branch on `kind` before reading any
  // exam-only field above; see ExamHome.tsx / ExamCatalog.tsx.
  kind?: 'exam' | 'skill-track';
  modules?: SkillTrackModule[];
  practiceBank?: PracticeBank;
}

// ── Official objectives (task-statements.json) ──────────────────────────────
export interface TaskStatement {
  id: string;            // e.g. "1.2" — the study guide's own numbering
  title: string;
  questionIds: string[];
}

export interface TaskStatementsFile {
  schemaVersion: string;
  examCode: string;
  domains: { id: number; tasks: TaskStatement[] }[];
}

export interface KnowledgeCheckQuestion {
  id: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface SkillTrackLesson {
  id: string;
  title: string;
  objectives: string[];
  notesFile: string;
  /** Real, existing HOL Lab id in ajch_hol_labs — never fabricated. Omitted when no match exists. */
  holLabId?: string;
  knowledgeCheck: KnowledgeCheckQuestion[];
}

export interface SkillTrackModule {
  id: string;
  title: string;
  lessons: SkillTrackLesson[];
  // Aggregated from the module's own lesson content, mirroring DomainConfig's
  // taxonomyIds — this is what the cross-vertical relationship engine
  // (build-content-intelligence.mjs, IDEA-0008) scores against.
  taxonomyIds?: string[];
}

/** A retained legacy exam-shaped MCQ bank, kept opt-in — never the primary content for a skill track. */
export interface PracticeBank {
  description: string;
  questionFiles: string[];
  questions: number;
}

export interface ExamRegistry {
  exams: ExamConfig[];
}

// Color scheme lookup — all Tailwind classes pre-defined for purge safety
export const EXAM_SCHEMES: Record<string, {
  sidebarActive: string;
  resourceHover: string;
  startButton: string;
}> = {
  violet: {
    sidebarActive: 'bg-violet-500/15 text-violet-200 border-l-2 border-violet-400 pl-2.5',
    resourceHover: 'hover:text-violet-300',
    startButton: 'bg-violet-700 hover:bg-violet-600 hover:shadow-lg hover:shadow-violet-500/20',
  },
  blue: {
    sidebarActive: 'bg-blue-500/15 text-blue-200 border-l-2 border-blue-400 pl-2.5',
    resourceHover: 'hover:text-blue-300',
    startButton: 'bg-blue-700 hover:bg-blue-600 hover:shadow-lg hover:shadow-blue-500/20',
  },
};

// ── Questions ──────────────────────────────────────────────────────────────
export interface Question {
  domain: number;
  id: string;
  scenario: string;
  question: string;
  options: [string, string, string, string];
  correct: 0 | 1 | 2 | 3;
  explanation: string;
  tags: string[];
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface DomainNote {
  id: string;
  domain: number;
  title: string;
  weight: number; // exam weight %
  content: string; // raw markdown
}

export interface LegacyScenario {
  id: string;
  title: string;
  description: string;
  architecture_notes?: string;
  key_patterns?: string[];
  questionIds?: string[];
}

export interface RichScenario {
  schemaVersion: '2.0';
  id: string;
  title: string;
  description: string;
  examId: string;
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedMinutes: number;
  domains: number[];
  scenario: {
    background: string;
    characters: ScenarioCharacter[];
  };
  questions: ScenarioQuestion[];
  keyLearnings: string[];
}

export type Scenario = LegacyScenario | RichScenario;

export function isRichScenario(s: Scenario): s is RichScenario {
  return (s as RichScenario).schemaVersion === '2.0';
}

export function scenarioQuestionText(q: ScenarioQuestion): string {
  return q.stem ?? q.question ?? '';
}

export interface ScenarioCharacter {
  name: string;
  role: string;
  concern: string;
}

export interface ScenarioQuestion {
  id: string;
  /** Older files use `question`; most RichScenario files (115 of 131 items) use `stem`. Read via scenarioQuestionText(). */
  question?: string;
  stem?: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface QuizSession {
  id: string;
  skillId: string;         // which skill this session belongs to
  startedAt: number;
  finishedAt?: number;
  domainFilter: number | null; // null = all domains
  answers: Record<string, number>; // questionId → chosen index
  score: number;
  total: number;
  userId?: string;         // GitHub user ID — set on login, undefined for anonymous
  /** How the attempt was run; absent on sessions saved before modes existed (= 'review'). */
  mode?: QuizMode;
}

/** review = answers shown as you go · timed = exam simulation, answers at the end ·
 *  missed = wrong-last-time + flagged · objective = one official objective. */
export type QuizMode = 'review' | 'timed' | 'missed' | 'objective';

/** An in-progress, unfinished quiz attempt — autosaved so closing the tab
 *  mid-quiz doesn't silently lose it. Kept separate from `QuizSession`
 *  (the finished-session history `getSessions()` reads) rather than reusing
 *  it, since pages like Progress already filter that array by `finishedAt`. */
export interface QuizDraft {
  domainFilter: number | null;
  questions: Question[];
  current: number;
  answers: Record<string, number>;
  chosen: number | null;
  revealed: boolean;
  savedAt: number;
}

export interface BlogPostMeta {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  /** GitHub username — used for avatar and profile link */
  authorGitHub?: string;
  date: string;
  updated: string | null;
  tags: string[];
  taxonomyIds?: string[];
  category: string;
  readingTime: number;
  featured: boolean;
  draft: boolean;
  /** Relative path to cover image, e.g. /images/blog/post.jpg — used for OG image */
  image?: string;
  /** Id of a topic in BlogManifest.topics. */
  topic?: string;
  /** The question the article answers, and its answer in two or three sentences. Shown before the text. */
  question?: string;
  shortAnswer?: string;
  /** Hand-picked next thing to open. `title` is only needed when it isn't an article. */
  next?: { href: string; title?: string; why?: string };
}

export interface BlogTopic { id: string; title: string; intro: string }

export interface BlogManifest {
  topics?: BlogTopic[];
  posts: BlogPostMeta[];
}

// ── 2-Loop Prep ────────────────────────────────────────────────────────────

/** One question answered in a prep loop session. */
export interface QuestionAttempt {
  questionId: string;
  examId: string;
  domain: number;
  chosenIndex: number;
  correct: boolean;
  timeSpentMs: number;
  attemptedAt: number; // Unix ms
  loop: 1 | 2;
  /** Loop 2 only: student's free-text reasoning before answer reveal. */
  reasoning?: string;
  /** How sure the learner said they were before checking (quiz confidence picker). */
  confidence?: 'guess' | 'unsure' | 'sure';
}

export interface DomainReadiness {
  domainId: number;
  score: number;                              // 0–100 weighted accuracy
  attempts: number;
  confidence: 'low' | 'medium' | 'high';     // <10 attempts / 10–25 / >25
  trend: 'improving' | 'stable' | 'declining';
}

export interface ReadinessReport {
  examId: string;
  generatedAt: string;
  overallScore: number;                       // weighted across domains
  domains: DomainReadiness[];
  predictedPassProbability: number;           // 0–1
  recommendedFocusDomain: number | null;
  totalAttempts: number;
}

/** A single Loop 1 or Loop 2 prep session. */
export interface PrepLoop {
  id: string;
  examId: string;
  startedAt: string;
  lastActiveAt: string;
  targetDate: string;
  loop: 1 | 2;
  attempts: QuestionAttempt[];
  report: ReadinessReport | null;
  /** Loop 2: critique returned by the secondary AI model. */
  aiValidation?: string;
  completed: boolean;
}