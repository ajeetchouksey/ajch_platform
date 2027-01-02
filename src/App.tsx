import { Suspense, useEffect, useRef } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import AppRoutes from '@/app/router';
import { renderLanding } from '@/features/landing/load';
import { landingPath } from '@/features/landing/paths';
import { AuthProvider, useAuth } from '@/lib/auth';
import { trackPageView } from '@/lib/analytics';
import { setCanonical } from '@/lib/canonical';
import { mergeAnonymousProgress } from '@/lib/storage';
import { useProgressSync } from '@/lib/useProgressSync';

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

function Site() {
  const { pathname } = useLocation();
  return <Suspense fallback={null}>{landingPath(pathname) ? renderLanding() : <AppRoutes />}</Suspense>;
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