/** What this browser knows about one SkillUp exam. SkillUp keeps it in localStorage under `skillup:<examId>`. */
export interface ExamProgress { id: string; passed: number; started: number; review: number }

/** Every exam started in this browser, the one studied most first. */
export function readExamProgress(): ExamProgress[] {
  const found: ExamProgress[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const id = /^skillup:([a-z0-9-]+)$/.exec(localStorage.key(i) ?? '')?.[1];
      if (!id || id === 'days' || id === 'tour') continue;
      const s = parse(localStorage.getItem(`skillup:${id}`)) as { progress?: Record<string, string>; rq?: Record<string, unknown> } | null;
      const marks = s?.progress && typeof s.progress === 'object' ? Object.values(s.progress) : [];
      if (marks.length) found.push({ id, passed: marks.filter((m) => m === 'done').length, started: marks.length, review: s?.rq && typeof s.rq === 'object' ? Object.keys(s.rq).length : 0 });
    }
  } catch { /* storage blocked: nothing to show */ }
  return found.sort((a, b) => b.started - a.started);
}

function parse(text: string | null): unknown {
  try { return JSON.parse(text ?? 'null'); } catch { return null; }
}
