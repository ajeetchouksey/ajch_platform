import { lazy, Suspense, useEffect, useRef } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Layout from '@/components/Layout';
import AppRoutes from '@/app/router';
import { renderLanding } from '@/features/landing/load';
import { landingPath } from '@/features/landing/paths';
import { AuthProvider, useAuth } from '@/lib/auth';
import { trackPageView } from '@/lib/analytics';
import { setCanonical } from '@/lib/canonical';
import { mergeAnonymousProgress } from '@/lib/storage';
import { useProgressSync } from '@/lib/useProgressSync';

// These pages have their own full-window frame, like the landing pages (src/features/site/SiteShell.tsx).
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

function GATracker() {
  const { pathname, search } = useLocation();
  // What people type in a search box stays out of the page view, and typing it is not a new view.
  const params = new URLSearchParams(search);
  params.delete('q');
  params.delete('in');
  const page = params.size ? `${pathname}?${params}` : pathname;
  useEffect(() => { trackPageView(page); }, [page]);
  return null;
}

// Every route gets its own canonical URL, including pages that don't call useMeta.
function CanonicalTracker() {
  const { pathname } = useLocation();
  useEffect(() => { setCanonical(pathname); }, [pathname]);
  return null;
}

// On first login, promote anonymous quiz sessions to the newly authenticated user
// and immediately trigger a Gist pull so progress from other devices is restored.
function AuthMerger() {
  const { user } = useAuth();
  const prevLogin = useRef<string | null>(null);
  useProgressSync(); // fires Gist pull whenever token appears (global — not profile-only)
  useEffect(() => {
    if (user && prevLogin.current === null) {
      mergeAnonymousProgress(user.login);
    }
    prevLogin.current = user?.login ?? null;
  }, [user]);
  return null;
}

const CONTENT_PAGE = /^\/(?:(?:blog|skillup)(?:\/.*)?|(?:hol-labs|usecases|tools)(?:\/[^/]*)?|home|search|team|contribute|subscribe)\/?$/;

/** Landing pages and content pages fill the window; every other address keeps the old site layout. */
function Site() {
  const { pathname } = useLocation();
  if (landingPath(pathname)) {
    return <Suspense fallback={null}>{renderLanding()}</Suspense>;
  }
  if (CONTENT_PAGE.test(pathname)) {
    return (
      <Suspense fallback={null}>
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
          <Route path="/home" element={<Sections />} />
          <Route path="/search" element={<Search />} />
          <Route path="/team" element={<Team />} />
          <Route path="/contribute" element={<Contribute />} />
          <Route path="/subscribe" element={<Subscribe />} />
          <Route path="/skillup/*" element={<SkillUpHost />} />
        </Routes>
      </Suspense>
    );
  }
  return (
    <Layout>
      <Suspense fallback={<div className="flex items-center justify-center py-24 text-slate-400">Loading…</div>}>
        <AppRoutes />
      </Suspense>
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <GATracker />
        <CanonicalTracker />
        <AuthMerger />
        <Site />
      </BrowserRouter>
    </AuthProvider>
  );
}