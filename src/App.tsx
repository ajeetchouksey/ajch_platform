import { Suspense, useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import AppRoutes from '@/app/router';
import { renderLanding } from '@/features/landing/load';
import { landingPath } from '@/features/landing/paths';
import { trackPageView } from '@/lib/analytics';
import { setCanonical } from '@/lib/canonical';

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

function Site() {
  const { pathname } = useLocation();
  return <Suspense fallback={null}>{landingPath(pathname) ? renderLanding() : <AppRoutes />}</Suspense>;
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <GATracker />
      <CanonicalTracker />
      <Site />
    </BrowserRouter>
  );
}
