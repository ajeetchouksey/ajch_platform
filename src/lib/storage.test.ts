import { describe, expect, it } from 'vitest';
import { getSessions, getUiFlag, setUiFlag } from './storage';

describe('getSessions', () => {
  it('reads the earlier quiz results', () => {
    localStorage.setItem('aarya_quiz_sessions', JSON.stringify([{ id: '1', skillId: 'ccaf', score: 8, total: 10 }]));
    expect(getSessions()).toHaveLength(1);
  });

  it('returns nothing for missing or damaged entries', () => {
    expect(getSessions()).toEqual([]);
    for (const bad of ['{broken', '{}', 'null']) {
      localStorage.setItem('aarya_quiz_sessions', bad);
      expect(getSessions()).toEqual([]);
    }
  });
});

describe('UI flags', () => {
  it('remembers a flag next to the ones already set', () => {
    localStorage.setItem('aarya_ui_flags', JSON.stringify({ earlier: '2026-12-01T00:00:00Z' }));
    expect(getUiFlag('tour')).toBeNull();
    setUiFlag('tour');
    expect(getUiFlag('tour')).toMatch(/^\d{4}-/);
    expect(getUiFlag('earlier')).toBe('2026-12-01T00:00:00Z');
  });

  it('copes with a damaged entry', () => {
    localStorage.setItem('aarya_ui_flags', '{broken');
    expect(getUiFlag('tour')).toBeNull();
  });
});
