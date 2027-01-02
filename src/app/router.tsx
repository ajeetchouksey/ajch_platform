import { lazy } from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router-dom';

// Every page brings its own frame: src/features/site/SiteShell.tsx. "/" and /start/* are landing pages, see src/App.tsx.
const Blog = lazy(() => import('@/features/blog/pages/Blog'));
const BlogArchive = lazy(() => import('@/features/blog/pages/BlogArchive'));
const BlogPost = lazy(() => import('@/features/blog/pages/BlogPost'));
const HolLabsCatalog = lazy(() => import('@/features/hol-labs/pages/HolLabsCatalog'));
const HolLabDetail = lazy(() => import('@/features/hol-labs/pages/HolLabDetail'));
const UseCasesCatalog = lazy(() => import('@/features/usecases/pages/UseCasesCatalog'));
const UseCaseDetail = lazy(() => import('@/features/usecases/pages/UseCaseDetail'));
const Tools = lazy(() => import('@/features/tools/pages/Tools'));
const ToolPage = lazy(() => import('@/features/tools/pages/ToolPage'));
const Team = lazy(() => import('@/features/profile/pages/Team'));
const Contribute = lazy(() => import('@/features/community/pages/Contribute'));
const Sections = lazy(() => import('@/pages/Sections'));
const Search = lazy(() => import('@/pages/Search'));
const Subscribe = lazy(() => import('@/pages/Subscribe'));
const SkillUpHost = lazy(() => import('@/features/skillup/SkillUpHost'));
const Docs = lazy(() => import('@/features/docs/pages/Docs'));
const DocText = lazy(() => import('@/features/docs/pages/DocText'));
const Maintainer = lazy(() => import('@/features/profile/pages/Maintainer'));
const MaintainerDashboard = lazy(() => import('@/features/analytics/pages/MaintainerDashboard'));
const Profile = lazy(() => import('@/features/profile/pages/Profile'));
const AuthCallback = lazy(() => import('@/pages/AuthCallback'));
const RolePrepRedirect = lazy(() => import('@/features/roleprep/pages/RolePrepRedirect'));
const NotFound = lazy(() => import('@/pages/NotFound'));

/** /exams/:examId and the pages below it are now under /skillup. */
function ExamRedirect() {
  return <Navigate to={`/skillup/${useParams()['*'] ?? ''}`} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/archive" element={<BlogArchive />} />
      <Route path="/blog/:slug" element={<BlogPost />} />
      <Route path="/hol-labs" element={<HolLabsCatalog />} />
      <Route path="/hol-labs/:id" element={<HolLabDetail />} />
      <Route path="/usecases" element={<UseCasesCatalog />} />
      <Route path="/usecases/:id" element={<UseCaseDetail />} />
      <Route path="/tools" element={<Tools />} />
      <Route path="/tools/:id" element={<ToolPage />} />
      <Route path="/skillup/*" element={<SkillUpHost />} />
      <Route path="/home" element={<Sections />} />
      <Route path="/search" element={<Search />} />
      <Route path="/docs" element={<Docs />} />
      <Route path="/docs/:id" element={<DocText />} />
      <Route path="/team" element={<Team />} />
      <Route path="/contribute" element={<Contribute />} />
      <Route path="/subscribe" element={<Subscribe />} />
      <Route path="/maintainer" element={<Maintainer />} />
      <Route path="/maintainer/dashboard" element={<MaintainerDashboard />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/auth/callback" element={<AuthCallback />} />

      {/* Earlier addresses */}
      <Route path="/start/*" element={<Navigate to="/" replace />} />
      <Route path="/exams/*" element={<ExamRedirect />} />
      <Route path="/maintainer/team" element={<Navigate to="/team" replace />} />
      <Route path="/roleprep/*" element={<RolePrepRedirect />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
