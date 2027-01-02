import { beforeEach, describe, expect, it } from 'vitest';
import { readExamProgress } from './skillup-resume';

describe('readExamProgress', () => {
  beforeEach(() => localStorage.clear());

  it('lists the exams started here, the most studied first', () => {
    localStorage.setItem('skillup:ab731', JSON.stringify({ progress: { a: 'done', b: 'weak' }, rq: { q1: 1 } }));
    localStorage.setItem('skillup:ccaf', JSON.stringify({ progress: { a: 'done', b: 'done', c: 'read' } }));
    expect(readExamProgress()).toEqual([
      { id: 'ccaf', passed: 2, started: 3, review: 0 },
      { id: 'ab731', passed: 1, started: 2, review: 1 },
    ]);
  });

  it('skips exams without progress, other keys and damaged entries', () => {
    localStorage.setItem('skillup:ab100', JSON.stringify({ progress: {} }));
    localStorage.setItem('skillup:days', JSON.stringify(['2027-01-02']));
    localStorage.setItem('skillup:ghc', '{broken');
    localStorage.setItem('other', '{}');
    localStorage.setItem('skillup:ai901', JSON.stringify({ progress: { a: 'read' } }));
    expect(readExamProgress().map((e) => e.id)).toEqual(['ai901']);
  });
});
