import { Mail, GitBranch } from 'lucide-react';
import { Button } from '@/components/ui';
import { canSubscribe, useSubscribe } from '@/lib/useSubscribe';

/** The one-line sign-up in the footer and home page of the old layout. The full form is the page /subscribe. */
export function SubscribeForm({ className = '' }: { className?: string }) {
  const { channel, switchChannel, value, setValue, state, submit } = useSubscribe();
  if (!canSubscribe) return null;

  if (state === 'success') {
    return <p className={`text-emerald-400 text-xs ${className}`}>{channel === 'email' ? 'You’re on the list.' : 'You’re on the list. GitHub should email you an invitation.'}</p>;
  }
  if (state === 'already_subscribed') {
    return <p className={`text-violet-300 text-xs ${className}`}>You’re already on the list.</p>;
  }

  const tab = (active: boolean) =>
    `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 ${active ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`;
  const tabStyle = (active: boolean) => active ? { background: 'rgba(139,92,246,0.18)', border: '1px solid rgba(139,92,246,0.30)' } : {};

  return (
    <form onSubmit={submit} className={className} noValidate>
      {(state === 'error' || state === 'invalid') && (
        <p role="alert" className="text-red-400 text-xs mb-2">{state === 'error' ? 'That didn’t work. Please try again.' : channel === 'email' ? 'Enter a full email address.' : 'Enter a GitHub username.'}</p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 mb-3 p-1 rounded-xl w-fit"
          style={{ background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(71,85,105,0.25)' }}>
          <button type="button" onClick={() => switchChannel('email')} className={tab(channel === 'email')} style={tabStyle(channel === 'email')}>
            <Mail size={11} /> Email
          </button>
          <button type="button" onClick={() => switchChannel('gh')} className={tab(channel === 'gh')} style={tabStyle(channel === 'gh')}>
            <GitBranch size={11} /> GitHub
          </button>
        </div>
        <input
          type={channel === 'email' ? 'email' : 'text'}
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder={channel === 'email' ? 'your@email.com' : '@githubhandle'}
          aria-label={channel === 'email' ? 'Email address' : 'GitHub handle'}
          maxLength={channel === 'email' ? 254 : 39}
          className="bg-slate-800/60 border border-slate-700/50 rounded-lg text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/30 transition-colors px-3 py-1.5 w-44 min-w-0"
        />
        <Button type="submit" variant="primary" size="sm" disabled={state === 'loading'}>
          {state === 'loading' ? 'Subscribing…' : 'Subscribe'}
        </Button>
      </div>
    </form>
  );
}
