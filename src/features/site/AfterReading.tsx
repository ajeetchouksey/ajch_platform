import { useState } from 'react';
import { sharePost } from '@/lib/share';
import { useHelpful } from '@/lib/useHelpful';

interface Props {
  /** Id the "Did this help?" votes are stored under. */
  voteId: string;
  title: string;
  /** Page path without the first slash; also the title of its GitHub discussion. */
  path: string;
  /** GitHub Discussions category. */
  category: 'field-notes' | 'general';
}

export function AfterReading({ voteId, title, path, category }: Props) {
  const { vote, cast } = useHelpful(voteId);
  const [shared, setShared] = useState(false);
  const share = async () => {
    if ((await sharePost({ title, url: window.location.origin + window.location.pathname })) === 'copied') {
      setShared(true);
      setTimeout(() => setShared(false), 2200);
    }
  };
  const discuss = `https://github.com/ajeetchouksey/ajch_platform/discussions/new?category=${category}&title=${encodeURIComponent(path)}`;
  return (
    <div className="ab-after">
      <div role="group" aria-label="Did this help?">
        <b aria-live="polite">{vote === 'up' ? 'Glad it helped.' : vote === 'down' ? 'Thanks. Tell us what’s missing.' : 'Did this help?'}</b>
        <button type="button" className="ab-quiet" aria-pressed={vote === 'up'} onClick={() => cast('up')}>Yes</button>
        <button type="button" className="ab-quiet" aria-pressed={vote === 'down'} onClick={() => cast('down')}>Not really</button>
      </div>
      <div>
        <button type="button" className="ab-quiet" onClick={share}><span aria-live="polite">{shared ? 'Link copied' : 'Share'}</span></button>
        <a className="ab-quiet" href={discuss}>Discuss on GitHub</a>
      </div>
    </div>
  );
}
