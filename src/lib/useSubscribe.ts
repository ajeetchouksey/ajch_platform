import { useState, type FormEvent } from 'react';

export type Channel = 'email' | 'gh';
type SubscribeState = 'idle' | 'invalid' | 'loading' | 'success' | 'error' | 'already_subscribed';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GH_RE = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

const WORKER_URL = import.meta.env.VITE_SUBSCRIBE_WORKER_URL as string | undefined;
/** False in builds without the sign-up service; the forms are hidden then. */
export const canSubscribe = !!WORKER_URL;

/** What both sign-up forms share: the value, the check and the request. */
export function useSubscribe() {
  const [channel, setChannel] = useState<Channel>('email');
  const [value, setValue] = useState('');
  const [state, setState] = useState<SubscribeState>('idle');

  async function submit(e: FormEvent) {
    e.preventDefault();
    const clean = channel === 'gh' ? value.trim().replace(/^@/, '') : value.trim();
    if (!WORKER_URL || !(channel === 'gh' ? GH_RE : EMAIL_RE).test(clean)) { setState('invalid'); return; }
    setState('loading');
    try {
      const res = await fetch(`${WORKER_URL}/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: channel === 'gh' ? 'github' : 'email', value: clean }),
      });
      if (res.status === 201) setValue('');
      setState(res.status === 201 ? 'success' : res.status === 200 ? 'already_subscribed' : 'error');
    } catch {
      setState('error');
    }
  }

  function switchChannel(c: Channel) {
    setChannel(c);
    setValue('');
    setState('idle');
  }

  return { channel, switchChannel, value, setValue, state, submit };
}
