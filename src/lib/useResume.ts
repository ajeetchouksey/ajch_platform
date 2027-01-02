import { useEffect, useState } from 'react';
import { loadExamRegistry } from '@/lib/content-loader';
import { readExamProgress } from '@/lib/skillup-resume';

/** The exam this browser is part-way through, if any. */
export function useResume() {
  const [resume, setResume] = useState<{ id: string; name: string } | null>(null);
  useEffect(() => {
    const found = readExamProgress()[0];
    if (!found) return;
    loadExamRegistry()
      .then((r) => {
        const exam = r.exams.find((e) => e.id === found.id);
        if (exam) setResume({ id: found.id, name: exam.shortTitle || exam.title });
      })
      .catch(() => {});
  }, []);
  return resume;
}
