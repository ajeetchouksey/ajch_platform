import { useEffect, useState } from 'react';
import { Button, Rows } from '@aaryaai/brand/ui';
import { SiteShell } from '@/features/site/SiteShell';
import { loadExamRegistry } from '@/lib/content-loader';
import { readExamProgress } from '@/lib/skillup-resume';
import { getSessions } from '@/lib/storage';
import { useMeta } from '@/lib/useMeta';

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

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

export default function Profile() {
  useMeta({ title: 'Your progress', description: 'The exams you have started on AaryaAI, kept in your browser.', noindex: true });
  const nameOf = useExamNames();
  const [exams] = useState(readExamProgress);
  const [earlier] = useState(readEarlier);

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
        {earlier.length > 0 && (
          <section className="ab-topic">
            <div><h2>Earlier quiz results</h2><p>From the quizzes AaryaAI had before the current exams.</p></div>
            <Rows items={earlier.map(([id, e]) => ({ title: nameOf(id), text: `${count(e.quizzes, 'quiz', 'quizzes')}, ${Math.round((100 * e.right) / e.asked)}% right` }))} />
          </section>
        )}
      </div>
    </SiteShell>
  );
}
