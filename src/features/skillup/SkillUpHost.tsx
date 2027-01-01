import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { getUiFlag, setUiFlag } from '@/lib/storage';

/**
 * Hosts the SkillUp learning experience inside the AaryaAI layout (header, navigation, footer).
 * The experience is built from ajch_skillup content by scripts/skillup-site (`--embed`) into
 * /skillup-assets/ during the Cloudflare Pages deploy; this page loads it once and mounts it.
 * The URL follows the open exam (/skillup, /skillup/ai901) so Back and shared links work.
 * No account is needed. The app keeps progress in this browser.
 */
const ASSETS = '/skillup-assets/';
// Same file names on every deploy, so the URL carries the deploy version (see vite.config.ts).
const V = `?v=${__SKILLUP_ASSETS_VERSION__}`;
const TOUR_FLAG = 'skillup.tour';
// Pages the old SkillUp had at /skillup/<exam>/<page>, and where each lives now.
// public/_redirects sends direct visits to /skillup/<exam>?view=…; links inside the site still arrive by path.
const OLD_PAGES = new Map([['notes', 'notes'], ['quiz', 'practice'], ['flashcards', 'practice'], ['scenarios', 'cases']]);

interface SkillUpInstance {
  destroy(): void;
  openExam(id: string | null): void;
}
interface SkillUpRuntime {
  start(host: HTMLElement, opts: {
    embedded: boolean;
    scroller?: HTMLElement;
    exam?: string;
    view?: string;
    onRoute?: (examId: string | null) => void;
    tour?: { seen(): boolean; done(): void };
  }): SkillUpInstance;
}
interface CatalogExam { id: string; code: string; title: string; provider: string; description?: string; topics: number; questions: number }
declare global {
  interface Window {
    SkillUpApp?: SkillUpRuntime;
    SKILLUP?: { catalog?: { exams?: CatalogExam[] } };
  }
}

let loading: Promise<void> | null = null;
function addScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(s);
  });
}
function loadSkillUp(): Promise<void> {
  if (window.SkillUpApp) return Promise.resolve();
  if (!loading) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = `${ASSETS}skillup.css${V}`;
    document.head.appendChild(css);
    loading = addScript(`${ASSETS}skillup-data.js${V}`).then(() => addScript(`${ASSETS}skillup-app.js${V}`));
    loading.catch(() => { loading = null; });
  }
  return loading;
}

export default function SkillUpHost() {
  const params = useParams();
  const examId = (params['*'] || '').split('/')[0] || null;
  const view = new URLSearchParams(useLocation().search).get('view') ?? OLD_PAGES.get((params['*'] || '').split('/')[1]);
  const navigate = useNavigate();
  const hostRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<SkillUpInstance | null>(null);
  const initialExam = useRef(examId);
  const initialView = useRef(view);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  // Load and mount once; the instance lives as long as the visitor stays in /skillup.
  useEffect(() => {
    let cancelled = false;
    loadSkillUp()
      .then(() => {
        if (cancelled || !hostRef.current || !window.SkillUpApp) return;
        appRef.current = window.SkillUpApp.start(hostRef.current, {
          embedded: true,
          scroller: document.getElementById('main') ?? undefined,
          exam: initialExam.current ?? undefined,
          view: initialView.current ?? undefined,
          onRoute: (id) => {
            const to = id ? `/skillup/${id}` : '/skillup';
            const at = window.location.pathname.replace(/\/$/, '');
            // Leaving an old address (/skillup/ccaf?view=notes, /skillup/ccaf/notes) only tidies the URL:
            // a router navigation would remount this page and lose the lesson just opened.
            if (id && (at === to || at.startsWith(`${to}/`))) window.history.replaceState(window.history.state, '', to);
            else if (at !== to) navigate(to);
          },
          tour: {
            seen: () => !!getUiFlag(TOUR_FLAG),
            done: () => setUiFlag(TOUR_FLAG),
          },
        });
        setReady(true);
      })
      .catch(() => { if (!cancelled) setFailed(true); });
    return () => {
      cancelled = true;
      appRef.current?.destroy();
      appRef.current = null;
    };
  }, [navigate]);

  // Back/forward or an in-site link changed the exam in the URL.
  useEffect(() => {
    appRef.current?.openExam(examId);
  }, [examId]);

  if (failed) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center text-slate-300">
        <h1 className="text-3xl font-semibold text-white mb-3">SkillUp is updating</h1>
        <p className="mb-6">The learning experience couldn't load. Please try again in a minute.</p>
        <Link to="/" className="text-violet-300 hover:text-white">Back to home</Link>
      </div>
    );
  }
  return (
    <>
      {!ready && <LoadingShimmer />}
      <div ref={hostRef} className="skillup-host w-full" />
    </>
  );
}

/** Placeholder shaped like the catalog while the SkillUp assets load, so the page never sits blank. */
function LoadingShimmer() {
  const bar = 'rounded-lg bg-slate-700/40 animate-pulse motion-reduce:animate-none';
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6" role="status" aria-label="Loading SkillUp">
      <div className={`${bar} h-4 w-32`} />
      <div className={`${bar} h-12 w-2/3`} />
      <div className={`${bar} h-4 w-1/2`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 pt-4">
        {[0, 1, 2].map((i) => <div key={i} className={`${bar} h-48 rounded-2xl`} />)}
      </div>
    </div>
  );
}
