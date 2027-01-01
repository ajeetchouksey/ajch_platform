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

// The blog has its own full-window frame, like the landing pages (src/features/blog/BlogShell.tsx).
const Blog = lazy(() => import('@/features/blog/pages/Blog'));
const BlogArchive = lazy(() => import('@/features/blog/pages/BlogArchive'));
const BlogPost = lazy(() => import('@/features/blog/pages/BlogPost'));

function GATracker() {
  const location = useLocation();
  useEffect(() => {
    trackPageView(location.pathname + location.search);
  }, [location]);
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

/** Landing pages and the blog fill the window; every other address keeps the site layout. */
function Site() {
  const { pathname } = useLocation();
  if (landingPath(pathname)) {
    return <Suspense fallback={null}>{renderLanding()}</Suspense>;
  }
  if (/^\/blog(\/|$)/.test(pathname)) {
    return (
      <Suspense fallback={null}>
        <Routes>
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/archive" element={<BlogArchive />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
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