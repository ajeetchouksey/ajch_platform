import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageMessage, SiteShell } from '@/features/site/SiteShell';
import { useMeta } from '@/lib/useMeta';
import { useAuth, type AuthProviderId } from '@/lib/auth';

/**
 * /auth/callback — landing page for the GitHub/Google OAuth web flows.
 *
 * The provider redirects here after the Cloudflare Worker exchanges the one-time
 * `code` for an access token. The Worker passes the token via the URL
 * fragment (#token=...&provider=...) so it is never sent to the Pages server.
 *
 * Security:
 *  - state param verified against sessionStorage nonce (CSRF protection)
 *  - URL fragment is cleared immediately (history.replaceState) before any
 *    other action, so the token never lingers in the address bar or history
 */
export default function AuthCallback() {
  useMeta({ title: 'Signing in', noindex: true });
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hash = window.location.hash.slice(1); // strip leading #
    const params = new URLSearchParams(hash);

    // Scrub the fragment from the address bar / history IMMEDIATELY before use
    window.history.replaceState(null, '', window.location.pathname);

    const token = params.get('token');
    const state = params.get('state');
    const errParam = params.get('error');
    const provider = (params.get('provider') as AuthProviderId | null) ?? 'github';

    if (errParam) {
      setError(errParam === 'access_denied' ? 'You chose not to give access.' : 'The sign-in service reported a problem. Please try again.'); // eslint-disable-line react-hooks/set-state-in-effect
      return;
    }

    if (!token || !state) {
      setError('The sign-in didn’t finish. Please try again.');
      return;
    }

    // CSRF: verify state matches the nonce stored before redirect
    const expectedState = sessionStorage.getItem('oauth_state');
    if (!expectedState || state !== expectedState) {
      setError('This sign-in didn’t start in this browser tab, so it was stopped. Please start again.');
      return;
    }
    sessionStorage.removeItem('oauth_state');

    const returnPath = sessionStorage.getItem('oauth_return') ?? '/';
    sessionStorage.removeItem('oauth_return');

    // Exchange token for user info and store in auth context
    loginWithToken(token, provider).then((ok) => {
      if (ok) {
        navigate(returnPath, { replace: true });
      } else {
        setError('Your account details didn’t load. Please try again.');
      }
    });
    // Deliberately don't include loginWithToken/navigate in deps — fires once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SiteShell section="/profile">
      {error ? (
        <div className="aa-wrap ab-message" role="alert">
          <h1>You’re not signed in</h1>
          <p>{error}</p>
          <Link to="/profile">Try again</Link>
        </div>
      ) : <PageMessage>Signing you in…</PageMessage>}
    </SiteShell>
  );
}
