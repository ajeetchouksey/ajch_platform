/** Kinds of content the relationship engine links, and how each is called on a page. */
export type ContentKind = 'blog' | 'exam' | 'tool' | 'note' | 'interview' | 'usecase' | 'lab';

export const TYPE_LABEL: Record<ContentKind, string> = {
  blog: 'Blog',
  exam: 'Exam',
  tool: 'Tool',
  note: 'Note',
  interview: 'Role Prep',
  usecase: 'Use Case',
  lab: 'Lab',
};
