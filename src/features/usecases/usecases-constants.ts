export const VERTICAL_LABEL: Record<string, string> = {
  'insurance':         'Insurance',
  'government':        'Government',
  'wealth-management': 'Wealth management',
  'education':         'Education',
  'private-lending':   'Private lending',
  'banking':           'Banking',
  'industrials':       'Industrials',
  'gtm':               'Sales and marketing',
  'operations':        'Operations',
  'real-estate':       'Real estate',
  'legal':             'Legal',
  'compliance':        'Compliance',
  'technology':        'Technology',
};

export const PATTERN_LABEL: Record<string, string> = {
  'document-rag':                    'Answers from documents (RAG)',
  'trigger-extract-validate-route':  'Extract, check and route',
  'research-synthesize-generate':    'Research, then write',
  'parallel-subagents':              'Several agents at once',
  'hitl-approval-gate':              'A person approves',
  'document-eval-structured-output': 'Document scoring',
};

/** How an agent uses a system it is connected to. Other values are shown as they are. */
export const INTEGRATION_LABEL: Record<string, string> = {
  read: 'Reads', write: 'Writes', 'read/write': 'Reads and writes', trigger: 'Starts the run', hitl: 'A person decides', action: 'Acts', serve: 'Serves', 'action + trigger': 'Acts, and starts the run',
};

/** Workflow steps (counted from 1) in which a person decides. Read from each case in ajch_ai_usecases. */
export const PERSON_DECIDES: Record<string, number[]> = {
  'aml-parallel-hitl': [4],
  'contract-redline-playbook-agent': [8, 9],
  'employee-onboarding-agent': [3],
  'incident-postmortem-synthesis': [9],
  'insurance-claims-triage': [8, 9],
  'internal-audit-testing': [6],
  'investment-proposal-drafting': [5],
  'invoice-ops-hitl': [5],
  'loan-application-underwriting': [9],
  'policy-memo-writer': [5],
  'vendor-onboarding': [4],
};

/** The steps as the small drawing takes them: true where a person decides. */
export const flowOf = (u: { id: string; workflowSteps?: string[] }) => (u.workflowSteps ?? []).map((_, i) => (PERSON_DECIDES[u.id] ?? []).includes(i + 1));
