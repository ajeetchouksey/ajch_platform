/**
 * aarya-subscribe — Cloudflare Worker
 * POST /subscribe    — dual-channel (email + GitHub handle) subscription endpoint
 *
 * Storage : D1 (subscriber list, see workers/schema.sql) + GitHub Gist (public aggregate stats)
 * Invites : GitHub App installation token → repo collaborator invite (read-only)
 * Security: CORS origin check, OWASP A03 input validation, KV rate limiting, PII-safe error logs
 *
 * Required secrets (set via `wrangler secret put <NAME>`):
 *   GIST_TOKEN             Fine-grained PAT, Gists R/W scope only
 *   PUBLIC_STATS_GIST_ID   Public gist ID        — aarya-stats.json
 *   GH_APP_ID              GitHub App ID (aarya-platform-bot)
 *   GH_APP_PRIVATE_KEY     GitHub App RSA private key (PEM, PKCS#1 or PKCS#8)
 *   GH_APP_INSTALLATION_ID GitHub App installation ID on ajch_platform repo
 */

// Allowed origins — prod + any local dev port (Vite falls back to 5174, 5175...
// whenever the default port is busy, so a fixed port list breaks CORS locally).
const PROD_ORIGIN = 'https://aaryaai.dev';
const LOCALHOST_RE = /^http:\/\/localhost:\d+$/;
function isAllowedOrigin(origin: string): boolean {
  return origin === PROD_ORIGIN || LOCALHOST_RE.test(origin);
}
// Keep scalar for backward-compatible default in json() helper
const ALLOWED_ORIGIN = PROD_ORIGIN;
const REPO_OWNER = 'ajeetchouksey';
const REPO_NAME = 'ajch_platform';
const GH_API = 'https://api.github.com';

// ── OWASP A03 — Input validation patterns ────────────────────────────────────
// Email: local-part ≤64 chars, domain ≤253; no nested quantifiers (ReDoS-safe).
const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?(?:\.[a-zA-Z]{2,})+$/;
// GitHub handle: starts/ends with alphanumeric, hyphens in middle only, max 39 chars.
const GH_HANDLE_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Env {
  /** Fine-grained PAT — Gists read/write scope only. */
  GIST_TOKEN: string;
  /** Public gist — contains only aggregate counts (email_count, gh_count). No PII. */
  PUBLIC_STATS_GIST_ID: string;
  GH_APP_ID: string;
  /** RSA private key PEM (PKCS#1 or PKCS#8). Stored as a Worker secret. */
  GH_APP_PRIVATE_KEY: string;
  GH_APP_INSTALLATION_ID: string;
  /** Workers KV namespace — used for per-IP rate limiting. */
  RATE_LIMITER: KVNamespace;
  /**
   * D1 database — subscriber list (type, value, subscribed_at). Replaces the old
   * Gist read-modify-write, which raced under concurrent /subscribe calls.
   * Schema: workers/schema.sql. Binding declared in wrangler.toml.
   */
  DB: D1Database;
  /** GitHub OAuth App client ID — used by /oauth/callback to exchange code for token. */
  GH_CLIENT_ID?: string;
  /** GitHub OAuth App client secret — NEVER expose client-side. Set via `wrangler secret put GH_CLIENT_SECRET`. */
  GH_CLIENT_SECRET?: string;
  /**
   * Google OAuth Client ID for user login (/oauth/google/callback) . Set via `wrangler secret put`.
   */
  GOOGLE_CLIENT_ID?: string;
  /** Google OAuth Client Secret for user login. NEVER expose client-side. */
  GOOGLE_CLIENT_SECRET?: string;
  /**
   * HMAC signing key for Google session tokens — minted once at OAuth callback
   * time (embedding the verified profile) so /profile/* calls never need to
   * re-verify against Google's own APIs. Random 32+ byte string.
   * Microsoft login is deferred (no Entra app registered yet) — this key is
   * written to be provider-agnostic so adding 'microsoft' back later needs no
   * changes here, just a new AUTHORIZE_CONFIG entry + callback handler.
   */
  SESSION_SIGNING_KEY?: string;
}

interface PublicStats {
  email_count: number;
  gh_count: number;
  synced_at: string;
}

interface Signals {
  signals: Record<string, number>;
  lastUpdated: string;
}

// ── DER helpers — PKCS#1 RSA key → PKCS#8 (required by Web Crypto API) ───────

function derLength(n: number): number[] {
  if (n < 0x80) return [n];
  if (n < 0x100) return [0x81, n];
  return [0x82, (n >> 8) & 0xff, n & 0xff];
}

/**
 * Wraps a raw PKCS#1 RSA private key in a PKCS#8 PrivateKeyInfo envelope.
 * Web Crypto's `importKey('pkcs8', ...)` requires PKCS#8 format; GitHub App
 * private keys are downloaded in PKCS#1 ("RSA PRIVATE KEY") format.
 */
function pkcs1ToPkcs8(pkcs1: Uint8Array): Uint8Array {
  // AlgorithmIdentifier for rsaEncryption OID 1.2.840.113549.1.1.1
  const rsaOid = Uint8Array.from([
    0x30, 0x0d,
    0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01,
    0x05, 0x00,
  ]);
  const version = Uint8Array.from([0x02, 0x01, 0x00]);
  const octetLen = derLength(pkcs1.length);
  const octet = Uint8Array.from([0x04, ...octetLen, ...pkcs1]);
  const inner = Uint8Array.from([...version, ...rsaOid, ...octet]);
  const seqLen = derLength(inner.length);
  return Uint8Array.from([0x30, ...seqLen, ...inner]);
}

// ── JWT (RS256) helpers ───────────────────────────────────────────────────────

function b64url(s: string): string {
  return btoa(s).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function b64urlBytes(buf: Uint8Array): string {
  return btoa(String.fromCharCode(...buf))
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

/** Reverse of b64url()/b64urlBytes() — restores standard base64 padding before atob(). */
function b64urlDecodeToString(s: string): string {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  return atob(padded);
}

function b64urlDecodeToBytes(s: string): Uint8Array {
  return Uint8Array.from(b64urlDecodeToString(s), (c) => c.charCodeAt(0));
}

async function signGitHubAppJWT(appId: string, pemKey: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = b64url(JSON.stringify({ iat: now - 60, exp: now + 540, iss: appId }));
  const signingInput = `${header}.${payload}`;

  const pemBody = pemKey.replace(/-----[^-]+-----|\s/g, '');
  const der = Uint8Array.from(atob(pemBody), c => c.charCodeAt(0));
  const pkcs8 = pemKey.includes('RSA PRIVATE KEY') ? pkcs1ToPkcs8(der) : der;

  const key = await crypto.subtle.importKey(
    'pkcs8', pkcs8 as BufferSource, // Uint8Array.from() types as ArrayBufferLike; never a SharedArrayBuffer here
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false, ['sign'],
  );
  const sig = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5', key,
    new TextEncoder().encode(signingInput),
  );
  return `${signingInput}.${b64urlBytes(new Uint8Array(sig))}`;
}

// ── Session token (HMAC-SHA256) — Google login sessions ──────────────────────
// Minted once at the OAuth callback (after verifying identity against the
// provider's own userinfo endpoint), embedding the profile directly so
// neither the client nor /profile/* calls ever need to re-contact Google.
// Format mirrors a JWT: base64url(header).base64url(payload).base64url(signature).
// (Microsoft login is deferred — 'provider' stays a literal union of one so
// adding 'microsoft' back later is a one-line type change.)

interface SessionPayload {
  provider: 'google';
  id: string;
  name: string | null;
  email?: string;
  avatar_url: string;
  exp: number; // unix seconds
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

async function signSessionToken(payload: SessionPayload, secret: string): Promise<string> {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64url(JSON.stringify(payload));
  const signingInput = `${header}.${body}`;
  const key = await hmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signingInput));
  return `${signingInput}.${b64urlBytes(new Uint8Array(sig))}`;
}

/** Verifies signature + expiry. Returns the embedded profile, or null if invalid/expired/malformed. */
async function verifySessionToken(token: string, secret: string): Promise<SessionPayload | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  try {
    const key = await hmacKey(secret);
    const valid = await crypto.subtle.verify(
      'HMAC', key, b64urlDecodeToBytes(sig) as BufferSource,
      new TextEncoder().encode(`${header}.${body}`),
    );
    if (!valid) return null;
    const payload = JSON.parse(b64urlDecodeToString(body)) as SessionPayload;
    if (typeof payload.exp !== 'number' || payload.exp * 1000 < Date.now()) return null;
    if (payload.provider !== 'google') return null;
    return payload;
  } catch {
    return null;
  }
}

/** Extracts and verifies the Bearer session token from an /profile/* request. */
async function authenticateProfileRequest(request: Request, env: Env): Promise<SessionPayload | null> {
  if (!env.SESSION_SIGNING_KEY) return null;
  const match = /^Bearer (.+)$/.exec(request.headers.get('Authorization') ?? '');
  if (!match) return null;
  return verifySessionToken(match[1], env.SESSION_SIGNING_KEY);
}

async function getInstallationToken(env: Env): Promise<string> {
  const jwt = await signGitHubAppJWT(env.GH_APP_ID, env.GH_APP_PRIVATE_KEY);
  const res = await fetch(
    `${GH_API}/app/installations/${env.GH_APP_INSTALLATION_ID}/access_tokens`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${jwt}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'aarya-subscribe-worker/1.0',
      },
    },
  );
  if (!res.ok) throw new Error(`installation-token:${res.status}`);
  const data = await res.json() as { token: string };
  return data.token;
}

// ── Gist API helpers ──────────────────────────────────────────────────────────

async function readGist<T>(gistId: string, filename: string, token: string): Promise<T> {
  const res = await fetch(`${GH_API}/gists/${gistId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'aarya-subscribe-worker/1.0',
    },
  });
  if (!res.ok) throw new Error(`gist-read:${res.status}`);
  const gist = await res.json() as { files: Record<string, { content: string }> };
  const content = gist.files[filename]?.content ?? '[]';
  return JSON.parse(content) as T;
}

async function writeGist(
  gistId: string, filename: string, content: unknown, token: string,
): Promise<void> {
  const res = await fetch(`${GH_API}/gists/${gistId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'aarya-subscribe-worker/1.0',
    },
    body: JSON.stringify({
      files: { [filename]: { content: JSON.stringify(content, null, 2) } },
    }),
  });
  if (!res.ok) throw new Error(`gist-write:${res.status}`);
}

// ── GitHub collaborator invite (non-fatal) ────────────────────────────────────

/** Sends a read-only collaborator invite via GitHub App token. Fire-and-forget. */
async function inviteCollaborator(handle: string, env: Env): Promise<void> {
  try {
    const token = await getInstallationToken(env);
    await fetch(
      `${GH_API}/repos/${REPO_OWNER}/${REPO_NAME}/collaborators/${handle}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
          'User-Agent': 'aarya-subscribe-worker/1.0',
        },
        body: JSON.stringify({ permission: 'read' }),
      },
    );
  } catch (err) {
    // Non-fatal; subscriber is already persisted. Log error code only — no PII.
    console.error('collaborator-invite-failed:', (err as Error).message);
  }
}

// ── Rate limiting (Workers KV — configurable windowed counters) ─────────────

interface WindowRateLimitOptions {
  keyPrefix: string;
  windowMs: number;
  max: number;
  ttlSeconds?: number;
}

const RATE_LIMIT_POLICIES = {
  subscribe: {
    keyPrefix: 'rl',
    windowMs: 15 * 60 * 1000,
    max: 5,
    ttlSeconds: 1800,
  },
  signal: {
    keyPrefix: 'sg',
    windowMs: 7 * 24 * 60 * 60 * 1000,
    max: 1,
    ttlSeconds: 7 * 24 * 60 * 60,
  },
  profile: {
    keyPrefix: 'pr',
    windowMs: 60 * 1000,
    max: 10,
    ttlSeconds: 120,
  },
} satisfies Record<string, WindowRateLimitOptions>;

/**
 * Generic windowed rate limiter for worker endpoints.
 * The key uses the same bucket pattern as the legacy implementation, while the
 * policy itself is centralized so every endpoint enforces a documented limit.
 */
async function checkWindowedRateLimit(
  env: Env,
  ip: string,
  { keyPrefix, windowMs, max, ttlSeconds }: WindowRateLimitOptions,
  suffix?: string,
): Promise<boolean> {
  const bucket = Math.floor(Date.now() / windowMs);
  const key = suffix ? `${keyPrefix}:${ip}:${suffix}:${bucket}` : `${keyPrefix}:${ip}:${bucket}`;
  const ttl = ttlSeconds ?? Math.max(60, Math.ceil(windowMs / 1000) * 2);

  try {
    const raw = await env.RATE_LIMITER.get(key);
    const parsed = raw !== null && raw !== undefined ? Number(raw) : 0;
    const count = Number.isFinite(parsed) ? parsed : 0;
    if (count >= max) return false;
    await env.RATE_LIMITER.put(key, String(count + 1), { expirationTtl: ttl });
    return true;
  } catch {
    // KV unavailable — fail open; rely on Cloudflare zone-level rules
    return true;
  }
}

/**
 * Returns false if the IP has exceeded 5 POST requests in the current 15-min
 * window. Uses Workers KV with a 30-min TTL per bucket key.
 * Fails open on KV errors to avoid blocking legitimate traffic — zone-level
 * Cloudflare rate limiting should be configured as the primary defence.
 */
async function checkRateLimit(env: Env, ip: string): Promise<boolean> {
  return checkWindowedRateLimit(env, ip, RATE_LIMIT_POLICIES.subscribe);
}

// ── CORS ──────────────────────────────────────────────────────────────────────

function corsHeadersFor(origin: string): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  };
}

function json(body: unknown, status: number, origin = ALLOWED_ORIGIN): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeadersFor(origin), 'Content-Type': 'application/json' },
  });
}

// ── Signal rate limiting — 1 per IP per contentId per 7 days ───────────────
async function checkSignalRateLimit(env: Env, ip: string, contentId: string): Promise<boolean> {
  return checkWindowedRateLimit(env, ip, RATE_LIMIT_POLICIES.signal, contentId);
}

async function handleSignalGet(env: Env, origin: string): Promise<Response> {
  let data: Signals;
  try {
    data = await readGist<Signals>(env.PUBLIC_STATS_GIST_ID, 'signals.json', env.GIST_TOKEN);
    if (!data || typeof data.signals !== 'object') data = { signals: {}, lastUpdated: '' };
  } catch {
    data = { signals: {}, lastUpdated: '' };
  }
  const total = Object.values(data.signals).reduce((a, b) => a + b, 0);
  return new Response(JSON.stringify({ total, byContent: data.signals }), {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': isAllowedOrigin(origin) ? origin : ALLOWED_ORIGIN,
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=300',
    },
  });
}

async function handleSignalPost(request: Request, env: Env, origin: string): Promise<Response> {
  let body: { contentId?: unknown };
  try {
    body = await request.json() as { contentId?: unknown };
  } catch {
    return json({ error: 'Invalid JSON' }, 400, origin);
  }

  const { contentId } = body;
  if (typeof contentId !== 'string' || !CONTENT_ID_RE.test(contentId)) {
    return json({ error: 'Invalid contentId' }, 400, origin);
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (!(await checkSignalRateLimit(env, ip, contentId))) {
    return json({ status: 'already_voted' }, 409, origin);
  }

  let data: Signals;
  try {
    data = await readGist<Signals>(env.PUBLIC_STATS_GIST_ID, 'signals.json', env.GIST_TOKEN);
    if (!data || typeof data.signals !== 'object') data = { signals: {}, lastUpdated: '' };
  } catch {
    data = { signals: {}, lastUpdated: '' };
  }

  data.signals[contentId] = (data.signals[contentId] ?? 0) + 1;
  data.lastUpdated = new Date().toISOString();

  try {
    await writeGist(env.PUBLIC_STATS_GIST_ID, 'signals.json', data, env.GIST_TOKEN);
  } catch (err) {
    console.error('signal-write-failed:', (err as Error).message);
    return json({ error: 'Service temporarily unavailable' }, 503, origin);
  }

  return json({ status: 'ok', count: data.signals[contentId] }, 200, origin);
}

// contentId: blog slug, exam+domain ID, use-case ID — allow dots for blog paths
const CONTENT_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,98}[a-zA-Z0-9]$|^[a-zA-Z0-9]$/;
// ── GitHub OAuth web flow callback ──────────────────────────────────────────
// GET /oauth/callback?code=...&state=...
// Called by GitHub after user approves the OAuth app. Exchanges the one-time
// code for an access token using the client_secret (stored as a Worker secret)
// then redirects to the SPA with the token in the URL fragment.
// The fragment is never sent to the Pages server — safe per OAuth spec.
async function handleOAuthCallback(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const code = url.searchParams.get('code') ?? '';
  const state = url.searchParams.get('state') ?? '';

  // OWASP A03 — validate params before use
  // code: GitHub issues 20-char hex codes; cap at 40 to be safe
  // state: UUID v4 format (crypto.randomUUID() on the client)
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!code || code.length > 40 || !state || !UUID_RE.test(state)) {
    return Response.redirect(`https://aaryaai.dev/auth/callback#error=invalid_request&state=${encodeURIComponent(state)}`, 302);
  }

  if (!env.GH_CLIENT_ID || !env.GH_CLIENT_SECRET) {
    return Response.redirect(`https://aaryaai.dev/auth/callback#error=server_misconfigured&state=${encodeURIComponent(state)}`, 302);
  }

  try {
    const res = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        client_id: env.GH_CLIENT_ID,
        client_secret: env.GH_CLIENT_SECRET,
        code,
      }),
    });

    const data = await res.json() as Record<string, unknown>;

    if (typeof data.access_token !== 'string' || !data.access_token) {
      return Response.redirect(`https://aaryaai.dev/auth/callback#error=access_denied&state=${encodeURIComponent(state)}`, 302);
    }

    // Token delivered via fragment — never appears in server logs or referrer headers
    const token = encodeURIComponent(data.access_token);
    return Response.redirect(`https://aaryaai.dev/auth/callback#token=${token}&state=${encodeURIComponent(state)}`, 302);
  } catch {
    return Response.redirect(`https://aaryaai.dev/auth/callback#error=server_error&state=${encodeURIComponent(state)}`, 302);
  }
}

// ── Google OAuth web flow callback ───────────────────────────────────────────
// Same shape as handleOAuthCallback above (GitHub), except there is no
// per-user Gist to fall back on: after exchanging the code and fetching the
// verified profile from the provider, we mint our own signed session token
// (see signSessionToken above) instead of forwarding Google's own access
// token — it expires in ~1hr, which would otherwise silently break
// background sync. (Microsoft login is deferred — no Entra app registered
// yet; add a handleOAuthMicrosoftCallback here + a route below when it is.)

const OAUTH_STATE_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SESSION_TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days

async function handleOAuthGoogleCallback(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const code = url.searchParams.get('code') ?? '';
  const state = url.searchParams.get('state') ?? '';

  if (!code || code.length > 512 || !state || !OAUTH_STATE_RE.test(state)) {
    return Response.redirect(`https://aaryaai.dev/auth/callback#error=invalid_request&state=${encodeURIComponent(state)}`, 302);
  }
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.SESSION_SIGNING_KEY) {
    return Response.redirect(`https://aaryaai.dev/auth/callback#error=server_misconfigured&state=${encodeURIComponent(state)}`, 302);
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        code,
        grant_type: 'authorization_code',
        redirect_uri: `${url.origin}/oauth/google/callback`,
      }),
    });
    const tokenData = await tokenRes.json() as Record<string, unknown>;
    if (typeof tokenData.access_token !== 'string') {
      return Response.redirect(`https://aaryaai.dev/auth/callback#error=access_denied&state=${encodeURIComponent(state)}`, 302);
    }

    const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (!userRes.ok) {
      return Response.redirect(`https://aaryaai.dev/auth/callback#error=profile_fetch_failed&state=${encodeURIComponent(state)}`, 302);
    }
    const profile = await userRes.json() as { sub: string; name?: string; email?: string; picture?: string };

    const sessionToken = await signSessionToken({
      provider: 'google',
      id: profile.sub,
      name: profile.name ?? null,
      email: profile.email,
      avatar_url: profile.picture ?? '',
      exp: Math.floor(Date.now() / 1000) + SESSION_TOKEN_TTL_SECONDS,
    }, env.SESSION_SIGNING_KEY);

    return Response.redirect(`https://aaryaai.dev/auth/callback#token=${encodeURIComponent(sessionToken)}&state=${encodeURIComponent(state)}&provider=google`, 302);
  } catch {
    return Response.redirect(`https://aaryaai.dev/auth/callback#error=server_error&state=${encodeURIComponent(state)}`, 302);
  }
}

// ── /profile/load, /profile/save — D1-backed progress store for Google logins ──
// GitHub logins never hit these; they sync via a private Gist instead (gist-sync.ts).

async function handleProfileLoad(request: Request, env: Env, origin: string): Promise<Response> {
  const identity = await authenticateProfileRequest(request, env);
  if (!identity) return json({ error: 'unauthorized' }, 401, origin);

  try {
    const row = await env.DB.prepare(
      'SELECT progress FROM user_profiles WHERE provider = ?1 AND provider_id = ?2',
    ).bind(identity.provider, identity.id).first<{ progress: string }>();
    return json({ progress: row ? JSON.parse(row.progress) : null }, 200, origin);
  } catch (err) {
    console.error('profile-load-failed:', (err as Error).message);
    return json({ error: 'Service temporarily unavailable' }, 503, origin);
  }
}

const MAX_PROFILE_PAYLOAD_BYTES = 100 * 1024;

async function handleProfileSave(request: Request, env: Env, origin: string): Promise<Response> {
  const identity = await authenticateProfileRequest(request, env);
  if (!identity) return json({ error: 'unauthorized' }, 401, origin);

  if (!(await checkWindowedRateLimit(env, identity.id, RATE_LIMIT_POLICIES.profile, identity.provider))) {
    return json({ error: 'rate_limited' }, 429, origin);
  }

  let bodyText: string;
  try {
    bodyText = await request.text();
  } catch {
    return json({ error: 'Invalid body' }, 400, origin);
  }
  if (bodyText.length > MAX_PROFILE_PAYLOAD_BYTES) {
    return json({ error: 'Payload too large' }, 413, origin);
  }
  try {
    JSON.parse(bodyText);
  } catch {
    return json({ error: 'Invalid JSON' }, 400, origin);
  }

  try {
    await env.DB.prepare(
      `INSERT INTO user_profiles (provider, provider_id, progress, updated_at) VALUES (?1, ?2, ?3, ?4)
       ON CONFLICT(provider, provider_id) DO UPDATE SET progress = excluded.progress, updated_at = excluded.updated_at`,
    ).bind(identity.provider, identity.id, bodyText, new Date().toISOString()).run();
    return json({ status: 'ok' }, 200, origin);
  } catch (err) {
    console.error('profile-save-failed:', (err as Error).message);
    return json({ error: 'Service temporarily unavailable' }, 503, origin);
  }
}

// ── GitHub OAuth Device Flow proxy ───────────────────────────────────────────
// Proxies browser → Worker → GitHub to bypass browser CORS restrictions.
// No client secret is transmitted — Device Flow only needs client_id.
async function handleOAuthDeviceCode(request: Request, origin: string): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return new Response(JSON.stringify({ error: 'invalid_request' }), { status: 400, headers: corsHeadersFor(origin) });
  }
  const ghRes = await fetch('https://github.com/login/device/code', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await ghRes.text();
  return new Response(data, {
    status: ghRes.status,
    headers: { ...corsHeadersFor(origin), 'Content-Type': 'application/json' },
  });
}

async function handleOAuthToken(request: Request, origin: string): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return new Response(JSON.stringify({ error: 'invalid_request' }), { status: 400, headers: corsHeadersFor(origin) });
  }
  const ghRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await ghRes.text();
  return new Response(data, {
    status: ghRes.status,
    headers: { ...corsHeadersFor(origin), 'Content-Type': 'application/json' },
  });
}

// ── Worker entry point ────────────────────────────────────────────────────────

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? '';

    // Handle preflight
    if (request.method === 'OPTIONS') {
      if (!isAllowedOrigin(origin)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: corsHeadersFor(origin) });
    }

    // OAuth callbacks — GET requests from the provider's own redirect; no Origin
    // header on these since they're top-level browser navigations, not fetch/XHR.
    const { pathname } = new URL(request.url);
    if (pathname === '/oauth/callback' && request.method === 'GET') {
      return handleOAuthCallback(request, env);
    }
    if (pathname === '/oauth/google/callback' && request.method === 'GET') {
      return handleOAuthGoogleCallback(request, env);
    }

    // Signal total — simple GET, no preflight; open to allowed origins only
    if (pathname === '/api/signal/total' && request.method === 'GET') {
      if (!isAllowedOrigin(origin)) return new Response('Forbidden', { status: 403 });
      return handleSignalGet(env, origin);
    }

    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    // CORS enforcement (browser clients only; servers always bypass CORS)
    if (!isAllowedOrigin(origin)) {
      return new Response('Forbidden', { status: 403 });
    }

    // Route by path
    if (pathname === '/oauth/device-code') return handleOAuthDeviceCode(request, origin);
    if (pathname === '/oauth/token') return handleOAuthToken(request, origin);
    if (pathname === '/api/signal') return handleSignalPost(request, env, origin);
    if (pathname === '/profile/load') return handleProfileLoad(request, env, origin);
    if (pathname === '/profile/save') return handleProfileSave(request, env, origin);
    if (pathname !== '/subscribe') return new Response('Not Found', { status: 404 });

    // Per-IP rate limiting (5 req / 15 min)
    const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    if (!(await checkRateLimit(env, ip))) {
      return json({ error: 'Too many requests — please wait before subscribing again.' }, 429);
    }

    // ── Parse + validate body (OWASP A03) ─────────────────────────────────────
    let body: { type?: unknown; value?: unknown };
    try {
      body = await request.json() as { type?: unknown; value?: unknown };
    } catch {
      return json({ error: 'Invalid JSON' }, 400);
    }

    const { type, value } = body;

    if (type !== 'email' && type !== 'github') {
      return json({ error: 'Invalid subscription type' }, 400);
    }
    if (typeof value !== 'string' || value.length === 0 || value.length > 254) {
      return json({ error: 'Invalid value' }, 400);
    }

    const trimmed = value.trim();
    const normalised = trimmed.toLowerCase();

    if (type === 'email' && !EMAIL_RE.test(normalised)) {
      return json({ error: 'Invalid email address' }, 400);
    }
    if (type === 'github' && !GH_HANDLE_RE.test(trimmed)) {
      return json({ error: 'Invalid GitHub handle' }, 400);
    }

    // ── Insert (D1 atomic upsert — replaces the Gist read-modify-write) ────────
    // ON CONFLICT DO NOTHING relies on the (type, value) primary key in
    // workers/schema.sql, so "already subscribed" is a single atomic statement
    // instead of a read-then-write that could race under concurrent requests.
    let changes: number;
    try {
      const result = await env.DB.prepare(
        'INSERT INTO subscribers (type, value, subscribed_at) VALUES (?1, ?2, ?3) ON CONFLICT(type, value) DO NOTHING',
      ).bind(type, normalised, new Date().toISOString()).run();
      changes = result.meta.changes;
    } catch (err) {
      console.error('subscriber-write-failed:', (err as Error).message);
      return json({ error: 'Service temporarily unavailable' }, 503);
    }

    if (changes === 0) {
      return json({ status: 'already_subscribed' }, 200);
    }

    // ── Update public stats (aggregate counts only — no PII) ──────────────────
    try {
      const counts = await env.DB.prepare(
        'SELECT type, COUNT(*) as n FROM subscribers GROUP BY type',
      ).all<{ type: string; n: number }>();
      const emailCount = counts.results.find(r => r.type === 'email')?.n ?? 0;
      const ghCount = counts.results.find(r => r.type === 'github')?.n ?? 0;
      const stats: PublicStats = {
        email_count: emailCount,
        gh_count: ghCount,
        synced_at: new Date().toISOString(),
      };
      await writeGist(env.PUBLIC_STATS_GIST_ID, 'aarya-stats.json', stats, env.GIST_TOKEN);
    } catch (err) {
      // Non-fatal — subscriber already persisted; stats will catch up on next subscribe
      console.error('stats-update-failed:', (err as Error).message);
    }

    // ── Invite GitHub collaborator (fire-and-forget) ───────────────────────────
    if (type === 'github') {
      void inviteCollaborator(trimmed, env);
    }

    return json({ status: 'subscribed' }, 201);
  },
};
