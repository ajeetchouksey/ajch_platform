import type { QuizSession } from '../types/content';

const SESSIONS_KEY = 'aarya_quiz_sessions';
const UI_FLAGS_KEY = 'aarya_ui_flags';

/** Results of the quizzes the site had before SkillUp. Nothing writes them any more; "Your progress" still shows them. */
export function getSessions(): QuizSession[] {
  const sessions = read(SESSIONS_KEY);
  return Array.isArray(sessions) ? sessions as QuizSession[] : [];
}

/** Moments that happen once, such as SkillUp's first tour: the time each one was seen. */
export function getUiFlag(name: string): string | null {
  return flags()[name] ?? null;
}

export function setUiFlag(name: string): void {
  try {
    localStorage.setItem(UI_FLAGS_KEY, JSON.stringify({ ...flags(), [name]: new Date().toISOString() }));
  } catch { /* storage blocked: the moment just happens again */ }
}

function flags(): Record<string, string> {
  return (read(UI_FLAGS_KEY) ?? {}) as Record<string, string>;
}

function read(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { return null; }
}
