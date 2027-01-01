import { useEffect, useState } from 'react';
import { emitContentHelpful } from '@/lib/engagement-events';

const WORKER_URL = (import.meta.env.VITE_SUBSCRIBE_WORKER_URL as string | undefined) ?? '';

// One fetch per page load, shared by every "was this helpful?" on the page.
let _signalCachePromise: Promise<Record<string, number>> | null = null;
function getSignalCounts(): Promise<Record<string, number>> {
  if (!WORKER_URL) return Promise.resolve({});
  _signalCachePromise ??= fetch(`${WORKER_URL}/api/signal/total`)
    .then(r => r.json() as Promise<{ byContent: Record<string, number> }>)
    .then(d => d.byContent ?? {})
    .catch(() => ({}));
  return _signalCachePromise;
}

export type Vote = 'up' | 'down' | null;

function savedVote(key: string): Vote {
  try { return localStorage.getItem(key) as Vote; } catch { return null; }
}

/** A reader's yes/no on one piece of content: kept in this browser, and a yes is also counted by the Worker. */
export function useHelpful(contentId: string) {
  const key = `aarya_fb_${contentId}`;
  const [vote, setVote] = useState<Vote>(() => savedVote(key));
  const [count, setCount] = useState(0);
  useEffect(() => {
    getSignalCounts().then(counts => setCount(counts[contentId] ?? 0)).catch(() => {});
  }, [contentId]);

  const cast = (v: 'up' | 'down') => {
    if (vote === v) return;
    setVote(v);
    try {
      localStorage.setItem(key, v);
      if (v === 'up') localStorage.setItem(`aarya_star_${contentId}`, '1');
      else localStorage.removeItem(`aarya_star_${contentId}`);
    } catch { /* storage blocked: the vote still counts for this visit */ }
    if (v === 'up') {
      if (WORKER_URL) {
        void fetch(`${WORKER_URL}/api/signal`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contentId }),
        }).catch(() => {});
      }
      emitContentHelpful(contentId); // notify GrowthPrompt — no silent external side effects
    }
  };
  return { vote, count, cast };
}
