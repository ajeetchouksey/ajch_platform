import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const PAUSE_MS = 250;

/**
 * The words in a search box, with `?q=` in the address following after a short pause.
 * The box can't take its value from the address directly: the router updates it a moment
 * later than the keystroke, and letters typed in between are lost.
 * `reset` names other parameters that belong to the old words.
 */
export function useSearchText(reset: readonly string[] = [], read = (params: URLSearchParams) => params.get('q') ?? ''): [string, (text: string) => void] {
  const [params, setParams] = useSearchParams();
  const inAddress = read(params);
  const [text, setText] = useState(inAddress);
  const [seen, setSeen] = useState(inAddress);
  const [written, setWritten] = useState(inAddress);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // The address changed without the box: Back, or a link to another search.
  if (inAddress !== seen) {
    setSeen(inAddress);
    if (inAddress !== written) setText(inAddress);
  }

  const type = (next: string) => {
    setText(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setWritten(next);
      setParams((p) => {
        for (const key of ['tag', ...reset]) p.delete(key);
        if (next) p.set('q', next); else p.delete('q');
        return p;
      }, { replace: true, preventScrollReset: true });
    }, PAUSE_MS);
  };
  return [text, type];
}
