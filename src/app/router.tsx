import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { lazy } from 'react';
// ── Home ──────────────────────────────────────────────────────────────────────
const HomeV2 = lazy(() => import('@/features/home/pages/HomeV2'));

// ── Skill Up (Exams) ──────────────────────────────────────────────────────────
// SkillUp runs inside the site layout; its experience is built by scripts/skillup-site.
const SkillUpHost = lazy(() => import('@/features/skillup/SkillUpHost'));

// ── Field Notes (Blog) ────────────────────────────────────────────────────────
const Blog = lazy(()=> import('@/features/blog/pages/Blog'));
const BlogPost = lazy(()=> import ('@/features/blog/pages/BlogPost'));

// ── AI Tools ──────────────────────────────────────────────────────────────────
const Tools =  lazy(()=> import('@/features/tools/pages/Tools'));
const TokenCounter =  lazy(()=> import('@/features/tools/pages/TokenCounter'));
const ContextVisualizer =  lazy(()=> import('@/features/tools/pages/ContextVisualizer'));
const McpScaffold =  lazy(()=> import('@/features/tools/pages/McpScaffold'));
const SystemPromptBuilder = lazy(() => import('@/features/tools/pages/SystemPromptBuilder'));
const ModelCostCalc = lazy(() => import('@/features/tools/pages/ModelCostCalc'));
const ToolSchemaBuilder = lazy(() => import('@/features/tools/pages/ToolSchemaBuilder'));
const RagChunkVisualizer = lazy(() => import('@/features/tools/pages/RagChunkVisualizer'));
const PromptTester = lazy(() => import('@/features/tools/pages/PromptTester'));
const PromptLibrary = lazy(() => import('@/features/tools/pages/PromptLibrary'));

// ── Role Prep ────────────────────────────────────────────────────────────
const RolePrepRedirect = lazy(() => import('@/features/roleprep/pages/RolePrepRedirect'));

// ── AI Use Cases ──────────────────────────────────────────────────────────────
const UseCasesCatalog = lazy(() => import('@/features/usecases/pages/UseCasesCatalog'));
const UseCaseDetail = lazy(() => import('@/features/usecases/pages/UseCaseDetail'));

// ── HOL Labs ──────────────────────────────────────────────────────────────────
const HolLabsCatalog = lazy(() => import('@/features/hol-labs/pages/HolLabsCatalog'));
const HolLabDetail = lazy(() => import('@/features/hol-labs/pages/HolLabDetail'));

// ── Docs ──────────────────────────────────────────────────────────────────────
const Docs = lazy(() => import('@/features/docs/pages/Docs'));

// ── Maintainer ─────────────────────────────────────────────────────────────────
const Maintainer = lazy(() => import('@/features/analytics/pages/Maintainer'));
const MaintainerDashboard = lazy(() => import('@/features/analytics/pages/MaintainerDashboard'));

// ── Profile / Team ────────────────────────────────────────────────────────────
const Profile = lazy(() => import('@/features/profile/pages/Profile'));
const TeamV2 = lazy(() => import('@/features/profile/pages/TeamV2'));
const Contribute = lazy(() => import('@/features/community/pages/Contribute'));
const Subscribe = lazy(() => import('@/pages/Subscribe'));
const AuthCallback = lazy(() => import('@/pages/AuthCallback'));
// ─────────────────────────────────────────────────────────────────────────────

// Backward-compat redirect helpers for /exams/:examId/* → /skillup/:examId/*
function ExamIdRedirect() {
  const { examId } = useParams<{ examId: string }>();
  return <Navigate to={`/skillup/${examId}`} replace />;
}
function ExamSubRedirect({ sub }: { sub: string }) {
  const { examId } = useParams<{ examId: string }>();
  return <Navigate to={`/skillup/${examId}/${sub}`} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* "/" and /start/* are landing pages, rendered outside the site layout (src/App.tsx) */}
      <Route path="/home" element={<HomeV2 />} />
      <Route path="/start/*" element={<Navigate to="/" replace />} />

      {/* Skill Up — primary routes */}
      <Route path="/skillup/*" element={<SkillUpHost />} />

      {/* /exams → /skillup backward-compat redirects */}
      <Route path="/exams" element={<Navigate to="/skillup" replace />} />
      <Route path="/exams/:examId" element={<ExamIdRedirect />} />
      <Route path="/exams/:examId/quiz" element={<ExamSubRedirect sub="quiz" />} />
      <Route path="/exams/:examId/notes" element={<ExamSubRedirect sub="notes" />} />
      <Route path="/exams/:examId/scenarios" element={<ExamSubRedirect sub="scenarios" />} />
      <Route path="/exams/:examId/progress" element={<ExamSubRedirect sub="progress" />} />

      {/* Field Notes */}
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:slug" element={<BlogPost />} />

      {/* AI Tools */}
      <Route path="/tools" element={<Tools />} />
      <Route path="/tools/token-counter" element={<TokenCounter />} />
      <Route path="/tools/context-visualizer" element={<ContextVisualizer />} />
      <Route path="/tools/mcp-scaffold" element={<McpScaffold />} />
      <Route path="/tools/system-prompt-builder" element={<SystemPromptBuilder />} />
      <Route path="/tools/model-cost-calc" element={<ModelCostCalc />} />
      <Route path="/tools/tool-schema-builder" element={<ToolSchemaBuilder />} />
      <Route path="/tools/rag-chunk-visualizer" element={<RagChunkVisualizer />} />
      <Route path="/tools/prompt-tester" element={<PromptTester />} />
      <Route path="/tools/prompt-library" element={<PromptLibrary />} />

      {/* Role Prep */}
      <Route path="/roleprep/*" element={<RolePrepRedirect />} />

      {/* AI Use Cases */}
      <Route path="/usecases" element={<UseCasesCatalog />} />
      <Route path="/usecases/:id" element={<UseCaseDetail />} />

      {/* HOL Labs */}
      <Route path="/hol-labs" element={<HolLabsCatalog />} />
      <Route path="/hol-labs/:id" element={<HolLabDetail />} />

      {/* Docs */}
      <Route path="/docs" element={<Docs />} />

      {/* Analytics / Maintainer */}
      <Route path="/maintainer" element={<Maintainer />} />
      <Route path="/maintainer/dashboard" element={<MaintainerDashboard />} />
      <Route path="/maintainer/team" element={<TeamV2 />} />

      {/* Profile / Team */}
      <Route path="/profile" element={<Profile />} />
      <Route path="/team" element={<TeamV2 />} />
      <Route path="/contribute" element={<Contribute />} />
      <Route path="/subscribe" element={<Subscribe />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
    </Routes>
  );
}
