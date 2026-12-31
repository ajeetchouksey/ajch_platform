/** The SkillUp exam this browser has studied most. SkillUp keeps progress in localStorage under `skillup:<examId>`. */
export interface SkillUpResume { id: string; passed: number; started: number; review: number; streak: number }

export function readSkillUpResume(): SkillUpResume | null {
  try {
    let best: SkillUpResume | null = null;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith('skillup:') || key === 'skillup:days') continue;
      const id = key.slice(8);
      if (!/^[a-z0-9-]+$/.test(id)) continue;
      const s = JSON.parse(localStorage.getItem(key) ?? 'null') as { progress?: Record<string, string>; rq?: Record<string, unknown> } | null;
      const marks = s?.progress && typeof s.progress === 'object' ? Object.values(s.progress) : [];
      if (!marks.length) continue;
      const entry = { id, passed: marks.filter(m => m === 'done').length, started: marks.length, review: s?.rq && typeof s.rq === 'object' ? Object.keys(s.rq).length : 0, streak: 0 };
      if (!best || entry.started > best.started) best = entry;
    }
    if (!best) return null;
    // Streak: consecutive local days ending today or yesterday, as SkillUp counts it.
    const raw = JSON.parse(localStorage.getItem('skillup:days') ?? '[]') as unknown;
    const days = new Set(Array.isArray(raw) ? raw.filter((d): d is string => typeof d === 'string') : []);
    const day = (n: number) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    let k = days.has(day(0)) ? 0 : 1;
    while (days.has(day(k))) { best.streak++; k++; }
    return best;
  } catch {
    return null;
  }
}
