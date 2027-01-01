import type { HolLabCostEstimate } from '@/lib/content-loader';

export const DOMAIN_LABELS: Record<string, string> = {
  'azure-ai-foundry': 'Microsoft Foundry',
  'github-copilot': 'GitHub Copilot',
  'agentic-ai': 'Agentic AI',
  'ai-architecture': 'AI architecture',
  'ai-engineering': 'AI engineering',
  'ai-strategy-and-governance': 'AI strategy and governance',
};

export const LEVEL_LABEL: Record<string, string> = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };

export const COST_TIER_LABEL: Record<HolLabCostEstimate['tier'], string> = {
  free: 'Little or no Azure cost',
  'low-cost': 'Low Azure cost',
  paid: 'Azure cost',
};

export const RELATION_LABEL: Record<'prerequisite' | 'next' | 'alternative', string> = {
  prerequisite: 'Do this lab first',
  next: 'Next lab',
  alternative: 'Another way to do it',
};

const MIGRATE_AGENTS = 'https://learn.microsoft.com/azure/foundry/agents/how-to/migrate';
const MIGRATE_FLOWS = 'https://learn.microsoft.com/azure/foundry-classic/how-to/prompt-flow-migration-overview';

/** Labs that use something Microsoft has given an end date. */
export const RETIRES: Record<string, { note: string; guide: string }> = {
  'build-first-agent-foundry-agent-service': { note: 'Uses threads and runs, which Microsoft retires on 31 March 2027.', guide: MIGRATE_AGENTS },
  'wire-content-safety-foundry-endpoint': { note: 'Uses prompt flow, which Microsoft retires on 20 April 2027.', guide: MIGRATE_FLOWS },
  'deploy-first-prompt-flow-azure-ai-foundry': { note: 'Prompt flow retires on 20 April 2027.', guide: MIGRATE_FLOWS },
};

export function duration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  return [h && `${h} h`, minutes % 60 && `${minutes % 60} min`].filter(Boolean).join(' ');
}
