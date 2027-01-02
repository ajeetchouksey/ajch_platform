import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Rows } from '@aaryaai/brand/ui';
import { SiteShell } from '@/features/site/SiteShell';
import { isProviderConfigured, useAuth, useIsOwner, type AuthProviderId } from '@/lib/auth';
import { loadExamRegistry } from '@/lib/content-loader';
import { readExamProgress } from '@/lib/skillup-resume';
import { getSessions } from '@/lib/storage';
import { useMeta } from '@/lib/useMeta';

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const PROVIDERS = ([['google', 'Google'], ['github', 'GitHub']] satisfies [AuthProviderId, string][]).filter(([id]) => isProviderConfigured(id));

/** Names of the exams, from the catalogue. Until it has loaded, an exam shows its id. */
function useExamNames() {
  const [names, setNames] = useState(new Map<string, string>());
  useEffect(() => { loadExamRegistry().then((r) => setNames(new Map(r.exams.map((e) => [e.id, e.title])))).catch(() => {}); }, []);
  return (id: string) => names.get(id) ?? id.toUpperCase();
}

/** Results of the quizzes the site had before SkillUp, added up for each exam. They no longer change. */
function readEarlier() {
  const exams = new Map<string, { quizzes: number; right: number; asked: number }>();
  for (const s of getSessions()) {
    if (!s.finishedAt || !s.total) continue;
    const e = exams.get(s.skillId) ?? { quizzes: 0, right: 0, asked: 0 };
    exams.set(s.skillId, { quizzes: e.quizzes + 1, right: e.right + s.score, asked: e.asked + s.total });
  }
  return [...exams];
}

function useEarlier() {
  const [earlier, setEarlier] = useState(readEarlier);
  // Signing in brings in results saved from another device.
  useEffect(() => {
    const update = () => setEarlier(readEarlier());
    window.addEventListener('progress-updated', update);
    return () => window.removeEventListener('progress-updated', update);
  }, []);
  return earlier;
}

export default function Profile() {
  useMeta({ title: 'Your progress', description: 'The exams you have started on AaryaAI, kept in your browser.', noindex: true });
  const { user, isLoading, login, logout } = useAuth();
  const isOwner = useIsOwner();
  const nameOf = useExamNames();
  const [exams] = useState(readExamProgress);
  const earlier = useEarlier();

  return (
    <SiteShell section="/profile">
      <div className="aa-wrap ab-head ab-head-plain">
        <h1>Your progress</h1>
        <p className="aa-lead">It’s kept in this browser, and isn’t sent to AaryaAI. Another device starts from the beginning, and clearing your browser data deletes it.</p>
      </div>
      <div className="aa-wrap ab-topics">
        <section className="ab-topic">
          <div><h2>Exams</h2></div>
          {exams.length > 0 ? (
            <Rows items={exams.map((e) => ({
              title: nameOf(e.id),
              text: [`${count(e.passed, 'topic')} passed`, e.started > e.passed && `${count(e.started - e.passed, 'topic')} in progress`, e.review > 0 && `${count(e.review, 'question')} to review`].filter(Boolean).join(', '),
              href: `/skillup/${e.id}`,
            }))} />
          ) : <div><p>You haven’t started an exam in this browser yet.</p><p className="ab-next-step"><Button href="/skillup">Choose an exam</Button></p></div>}
        </section>
        {(earlier.length > 0 || user || PROVIDERS.length > 0) && (
          <section className="ab-topic">
            <div><h2>Earlier quiz results</h2><p>From the quizzes AaryaAI had before the current exams.</p></div>
            <div>
              {earlier.length > 0 && <Rows items={earlier.map(([id, e]) => ({ title: nameOf(id), text: `${count(e.quizzes, 'quiz', 'quizzes')}, ${Math.round((100 * e.right) / e.asked)}% right` }))} />}
              {user ? (
                <div className="ab-next-step">
                  <p>You’re signed in as {user.name || user.login}.{earlier.length === 0 && ' No earlier results are saved with this account.'}</p>
                  <p className="ab-links">
                    {isOwner && <Link to="/maintainer/dashboard">Site figures</Link>}
                    <button type="button" className="ab-quiet" onClick={logout}>Sign out</button>
                  </p>
                </div>
              ) : !isLoading && PROVIDERS.length > 0 && (
                <div className={earlier.length ? 'ab-next-step' : undefined}>
                  <p>If you saved results to an account, sign in to see them. You don’t need an account for anything else, and signing in doesn’t move your exam progress to another device.</p>
                  <p className="ab-links">{PROVIDERS.map(([id, label]) => <button key={id} type="button" className="ab-quiet" onClick={() => login(id)}>Sign in with {label}</button>)}</p>
                  {PROVIDERS.some(([id]) => id === 'github') && <p className="ab-source">GitHub asks you to allow access to your gists, because results were saved in a private gist of yours.</p>}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
