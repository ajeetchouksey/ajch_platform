import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { lazy } from 'react';
// ── Home ──────────────────────────────────────────────────────────────────────
const HomeV2 = lazy(() => import('@/features/home/pages/HomeV2'));

// ── Role Prep ────────────────────────────────────────────────────────────
const RolePrepRedirect = lazy(() => import('@/features/roleprep/pages/RolePrepRedirect'));

// ── Docs ──────────────────────────────────────────────────────────────────────
const Docs = lazy(() => import('@/features/docs/pages/Docs'));

// ── Maintainer ─────────────────────────────────────────────────────────────────
const Maintainer = lazy(() => import('@/features/analytics/pages/Maintainer'));
const MaintainerDashboard = lazy(() => import('@/features/analytics/pages/MaintainerDashboard'));

// ── Profile / Team ────────────────────────────────────────────────────────────
const Profile = lazy(() => import('@/features/profile/pages/Profile'));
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

      {/* /exams → /skillup backward-compat redirects */}
      <Route path="/exams" element={<Navigate to="/skillup" replace />} />
      <Route path="/exams/:examId" element={<ExamIdRedirect />} />
      <Route path="/exams/:examId/quiz" element={<ExamSubRedirect sub="quiz" />} />
      <Route path="/exams/:examId/notes" element={<ExamSubRedirect sub="notes" />} />
      <Route path="/exams/:examId/scenarios" element={<ExamSubRedirect sub="scenarios" />} />
      <Route path="/exams/:examId/progress" element={<ExamSubRedirect sub="progress" />} />

      {/* Articles, use cases, labs and exams have their own frame, see src/App.tsx */}

      {/* Role Prep */}
      <Route path="/roleprep/*" element={<RolePrepRedirect />} />

      {/* Docs */}
      <Route path="/docs" element={<Docs />} />

      {/* Analytics / Maintainer */}
      <Route path="/maintainer" element={<Maintainer />} />
      <Route path="/maintainer/dashboard" element={<MaintainerDashboard />} />
      <Route path="/maintainer/team" element={<Navigate to="/team" replace />} />

      {/* Profile / Team */}
      <Route path="/profile" element={<Profile />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
    </Routes>
  );
}
