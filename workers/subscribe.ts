/**
 * aarya-subscribe — Cloudflare Worker
 * POST /subscribe        — dual-channel (email + GitHub handle) subscription endpoint
 * POST /api/signal       — one "helpful" vote for a page
 * GET  /api/signal/total — votes per page
 *
 * Storage : D1 (subscriber list, see workers/schema.sql) + GitHub Gist (public "helpful" votes)
 * Invites : GitHub App installation token → repo collaborator invite (read-only)
 * Security: CORS origin check, OWASP A03 input validation, KV rate limiting, PII-safe error logs
 *
 * Required secrets (set via `wrangler secret put <NAME>`):
 *   GIST_TOKEN             Fine-grained PAT, Gists R/W scope only
 *   PUBLIC_STATS_GIST_ID   Public gist ID        — signals.json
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
  /** Public gist — holds the "helpful" votes per page (signals.json). No PII. */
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
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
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

// ── Worker entry point ────────────────────────────────────────────────────────

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? '';

    // Handle preflight
    if (request.method === 'OPTIONS') {
      if (!isAllowedOrigin(origin)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: corsHeadersFor(origin) });
    }

    const { pathname } = new URL(request.url);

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
    if (pathname === '/api/signal') return handleSignalPost(request, env, origin);
    // The site posts sign-ups to the bare host; /subscribe is the documented path.
    if (pathname !== '/' && pathname !== '/subscribe') return new Response('Not Found', { status: 404 });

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

    // ── Invite GitHub collaborator (fire-and-forget) ───────────────────────────
    if (type === 'github') {
      void inviteCollaborator(trimmed, env);
    }

    return json({ status: 'subscribed' }, 201);
  },
};
