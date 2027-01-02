import { Button, Rows, Section } from '@aaryaai/brand/ui';
import maintainer from '@/data/maintainer.json';
import { SiteShell } from '@/features/site/SiteShell';
import { useMeta } from '@/lib/useMeta';
import { canSubscribe, useSubscribe, type Channel } from '@/lib/useSubscribe';

const LINKEDIN = maintainer.links.find((l) => l.label === 'LinkedIn')!.url;
const CHANNELS: { id: Channel; label: string }[] = [{ id: 'email', label: 'Email' }, { id: 'gh', label: 'GitHub' }];

function Form() {
  const { channel, switchChannel, value, setValue, state, submit } = useSubscribe();
  const email = channel === 'email';
  if (state === 'success' || state === 'already_subscribed') {
    return (
      <div className="ab-answer" role="status">
        <h2>{state === 'success' ? 'You’re on the list' : 'You’re already on the list'}</h2>
        {state === 'success' && !email && <p>GitHub should email you an invitation to the AaryaAI repository. Accept it to follow along there.</p>}
      </div>
    );
  }
  return (
    <form className="ab-form" onSubmit={submit} noValidate>
      <fieldset className="ab-choice">
        <legend>How should we reach you?</legend>
        {CHANNELS.map((c) => (
          <label key={c.id}><input type="radio" name="channel" checked={channel === c.id} onChange={() => switchChannel(c.id)} />{c.label}</label>
        ))}
      </fieldset>
      <label>
        {email ? 'Email address' : 'GitHub username'}
        <input type={email ? 'email' : 'text'} autoComplete={email ? 'email' : 'off'} maxLength={email ? 254 : 39} value={value}
          onChange={(e) => setValue(e.target.value)} aria-invalid={state === 'invalid'} aria-describedby="subscribe-problem" />
      </label>
      <p id="subscribe-problem" role="alert" className="ab-problem">
        {state === 'invalid' && (email ? 'Enter a full email address, like name@example.com.' : 'Enter your GitHub username, without spaces.')}
        {state === 'error' && 'That didn’t work. Check your connection and try again.'}
      </p>
      <Button type="submit" disabled={state === 'loading'}>{state === 'loading' ? 'Adding you…' : 'Subscribe'}</Button>
    </form>
  );
}

export default function Subscribe() {
  useMeta({ title: 'Subscribe', description: 'Leave your email or GitHub username to hear about new AaryaAI articles, labs and exam practice.' });
  return (
    <SiteShell section="/subscribe">
      <div className="aa-wrap ab-head ab-head-top">
        <div>
          <h1>Hear about new work</h1>
          <p className="aa-lead">Leave your email or GitHub username to hear about new articles, labs and exam practice. There’s no regular newsletter yet.</p>
        </div>
        {canSubscribe ? <Form /> : <p>Sign-up isn’t available right now. You can follow Ajeet on LinkedIn or GitHub instead.</p>}
      </div>
      <Section title="Other ways to follow" split>
        <Rows items={[
          { title: 'LinkedIn', text: 'Ajeet’s profile. Also the place to write if you want to be taken off the list.', href: LINKEDIN },
          { title: 'GitHub', text: 'Watch the repository to see every change as it happens.', href: 'https://github.com/ajeetchouksey/ajch_platform' },
        ]} />
      </Section>
    </SiteShell>
  );
}
