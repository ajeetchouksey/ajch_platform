import { Check, Feature, Quiz, Rows, type LandingContent } from '@aaryaai/brand/ui';
import { RETIRES } from '@/features/hol-labs/hol-labs-constants';
import type { LandingPath } from './paths';

// Steps of each design; true marks a step a person approves (from ajch_ai_usecases).
const o = false;
const P = true;
export const FLOWS = {
  aml: [o, o, o, P, o, o],
  claims: [o, o, o, o, o, o, o, P, P, o],
  postmortem: [o, o, o, o, o, o, o, o, P, o, o],
};

export const LABS = [
  { href: '/hol-labs/build-the-ai-council-governance-gate', title: 'Build the approval gate for an AI pilot', time: '1 h 25 min', price: 'No Azure cost' },
  { href: '/hol-labs/build-first-agent-foundry-agent-service', title: 'Build your first agent in Foundry', time: '1 h 5 min', price: 'Under $0.50 in Azure', note: RETIRES['build-first-agent-foundry-agent-service'].note },
  { href: '/hol-labs/wire-content-safety-foundry-endpoint', title: 'Add Content Safety to an endpoint', time: '50 min', price: 'A few cents', note: RETIRES['wire-content-safety-foundry-endpoint'].note },
  { href: '/hol-labs/deploy-first-prompt-flow-azure-ai-foundry', title: 'Deploy your first prompt flow', time: '40 min', price: 'A few cents', note: RETIRES['deploy-first-prompt-flow-azure-ai-foundry'].note },
];

// ab731-d3-004 in ajch_skillup, shortened.
export const SAMPLE_QUESTION = {
  scenario: 'A company is about to roll out Microsoft 365 Copilot to everyone. HR worries about job fears, Legal about data, and Finance wants to see the return.',
  question: 'What should be in place before the rollout?',
  options: [
    'IT leads, and handles concerns as they come up',
    'A pause until every concern is fully resolved',
    'A data governance committee focused on compliance',
    'An AI Council with IT, Legal, HR, Finance and the business',
  ],
  correct: 3,
  why: 'An AI Council brings everyone who can block the rollout into one plan. A data committee alone misses change management and return, and waiting for every concern to go away delays the value.',
};

const MIGRATE = RETIRES['build-first-agent-foundry-agent-service'].guide;
const FLOW_MIGRATE = RETIRES['deploy-first-prompt-flow-azure-ai-foundry'].guide;

export const PAGES: Record<Exclude<LandingPath, '/'>, LandingContent & { section: string }> = {
  '/start/articles': {
    section: 'Articles',
    vertical: 'articles',
    hero: {
      title: 'Fix the agent problem in front of you',
      lead: 'Short articles on what breaks when AI agents meet real users, and what to change.',
      actions: [{ label: 'Find my problem', href: '#problems' }, { label: 'See all articles', href: '/blog' }],
    },
    visual: <Feature art="the-degradation-ladder" kicker="7 minutes" title="Your retry loop is not a fallback strategy"
      text="Trying a failed call three times, then showing an error, isn’t a plan. This shows five better steps."
      action={{ label: 'Read it now', href: '/blog/the-degradation-ladder' }} />,
    detail: {
      id: 'problems',
      title: 'Which of these sounds like yours?',
      body: <Rows items={[
        { title: '“Changing the model means changing code everywhere.”', text: 'If Your Function Is Named callAnthropic(), You Don’t Have an Abstraction', href: '/blog/the-boring-interface' },
        { title: '“It forgets things, or makes them up.”', text: 'You’re Wasting 60% of Your Context Window', href: '/blog/context-budget-rule' },
        { title: '“It answers questions it was never meant to.”', text: 'When Your Burger Bot Goes Rogue', href: '/blog/order-bot-domain-boundary' },
        { title: '“It says 200 OK, and users are angry.”', text: 'Observability for LLMs', href: '/blog/llm-observability' },
        { title: '“Search finds the documents, but the answer is still wrong.”', text: 'RAG vs Agentic RAG', href: '/blog/rag-vs-agentic-rag' },
      ]} />,
    },
    questions: [
      { q: 'How current is it?', a: 'Every article shows the date it was written. The ones linked here are all from 2026.' },
      { q: 'Is it only for Azure?', a: 'No. Some articles are about Microsoft Foundry. Most apply to any model.' },
      { q: 'Can I write one?', a: 'Yes. Propose it on the Contribute page first. Once the idea is agreed you write it, and it is reviewed before it goes live.' },
    ],
    closing: { title: 'Pick one problem. Give it ten minutes.', action: { label: 'See all articles', href: '/blog' } },
  },
  '/start/usecases': {
    section: 'Use cases',
    vertical: 'usecases',
    hero: {
      title: 'Walk into the design review with a plan',
      lead: 'Complete agent designs from banking, insurance, legal and operations. Each one shows every step from trigger to result.',
      actions: [{ label: 'Open the claims design', href: '/usecases/insurance-claims-triage' }, { label: 'Browse all designs', href: '/usecases' }],
    },
    visual: <Feature flow={FLOWS.claims} kicker="Insurance" title="Claims intake agent"
      text="The raised gold pillars are the steps a person approves. The agent does the rest." />,
    detail: {
      title: 'Find one close to your work',
      body: <Rows columns={2} items={[
        { title: 'Anti-money laundering', text: 'Banking', href: '/usecases/aml-parallel-hitl' },
        { title: 'Loan underwriting', text: 'Banking', href: '/usecases/loan-application-underwriting' },
        { title: 'Claims intake', text: 'Insurance', href: '/usecases/insurance-claims-triage' },
        { title: 'Contract redlines', text: 'Legal', href: '/usecases/contract-redline-playbook-agent' },
        { title: 'Invoice operations', text: 'Operations', href: '/usecases/invoice-ops-hitl' },
        { title: 'Incident write-ups', text: 'Technology', href: '/usecases/incident-postmortem-synthesis' },
      ]} />,
    },
    questions: [
      { q: 'Can I use these at work?', a: 'Yes. Use them as a starting point, then change the steps to fit your own rules and risks.' },
      { q: 'Do they need Azure?', a: 'No. The steps and the decisions carry over to other platforms, even where a design names a product.' },
      { q: 'I see a mistake, or have a design to add.', a: 'Open an issue on the use cases repository on GitHub, ajeetchouksey/ajch_ai_usecases.' },
    ],
    closing: { title: 'Bring a drawing, not a blank page', action: { label: 'Browse all designs', href: '/usecases' } },
  },
  '/start/labs': {
    section: 'Labs',
    vertical: 'labs',
    hero: {
      title: 'Build it tonight, step by step',
      lead: 'Four guided labs. You see the time and the Azure cost before you start.',
      actions: [{ label: 'Start with the approval gate', href: LABS[0].href }, { label: 'See all labs', href: '/hol-labs' }],
    },
    visual: <Feature code={['[ ] Draft the AI Council roster', '[ ] Write the governance checklist', '[ ] Score value against feasibility', '[ ] Decide who signs off what']}
      kicker="1 h 25 min, no Azure needed" title="Take a pilot to production" text="You finish with the people list, checklist and approval rules a real AI council needs." />,
    detail: {
      title: 'Time and Azure cost, before you start',
      body: <Rows items={LABS.map((l) => ({ title: l.title, text: `${l.time}. ${l.price}.`, note: l.note, href: l.href }))} />,
    },
    questions: [
      { q: 'Do I need an Azure account?', a: 'For three of the four. The approval gate lab needs nothing installed.' },
      { q: 'What does the Azure cost cover?', a: 'The Azure services you use during the lab, if you delete them at the end. Prices can change, so check yours in Azure.' },
      { q: 'A step no longer works. What now?', a: 'Open an issue on the labs repository on GitHub, ajeetchouksey/ajch_hol_labs.' },
    ],
    closing: { title: 'One evening, one working thing', action: { label: 'See all labs', href: '/hol-labs' } },
  },
  '/start/exams': {
    section: 'Exams',
    vertical: 'exams',
    hero: {
      title: 'Know why every answer is right',
      lead: 'Practice for AI exams from Microsoft, GitHub and Anthropic, with the reason behind each answer.',
      actions: [{ label: 'Choose your exam', href: '#exams' }],
      note: 'No account needed. Your progress is saved in this browser.',
    },
    visual: <Quiz title="Try one from AB-731" {...SAMPLE_QUESTION} />,
    detail: {
      id: 'exams',
      title: 'Which exam are you taking?',
      body: <Rows columns={2} items={[
        { title: 'AB-731 AI Transformation Leader', text: 'Microsoft', href: '/skillup/ab731' },
        { title: 'AB-100 Agentic AI Business Solutions Architect', text: 'Microsoft', href: '/skillup/ab100' },
        { title: 'AI-901 Azure AI Fundamentals', text: 'Microsoft', href: '/skillup/ai901' },
        { title: 'GH-300 GitHub Copilot', text: 'GitHub', href: '/skillup/ghc' },
        { title: 'GH-600 Agentic AI Developer', text: 'GitHub', href: '/skillup/gh600' },
        { title: 'Claude Architect, Foundations', text: 'Anthropic', href: '/skillup/ccaf' },
        { title: 'Claude Architect, Professional', text: 'Anthropic', href: '/skillup/ccap' },
        { title: 'Claude Developer', text: 'Anthropic', href: '/skillup/ccdv' },
        { title: 'Claude Associate', text: 'Anthropic', href: '/skillup/ccao' },
      ]} />,
    },
    questions: [
      { q: 'Are these the real exam questions?', a: 'No. They are practice questions written from each exam’s published skills list.' },
      { q: 'Can anyone take the Claude exams?', a: 'No. Only people who work at a company in the Claude Partner Network can register, with their company email.' },
      { q: 'Can I add a question?', a: 'Yes. Submit one on the Contribute page. It is reviewed before it is added, and you are credited by name.' },
    ],
    closing: { title: 'Ten minutes today beats a weekend later', action: { label: 'Choose your exam', href: '/skillup' } },
  },
  '/start/foundry': {
    section: 'Articles',
    vertical: 'articles',
    hero: {
      title: 'Will your Foundry agent stop on 31 March?',
      lead: 'Microsoft retires the older agents that day. Pick what your code calls and you’ll know.',
    },
    visual: <Check question="What does your code use?" options={[
      { id: 'classic', label: <><code>create_agent()</code>, threads and runs</>, title: 'It stops on 31 March 2027', text: 'These are the older, “classic” agents. They need moving to the new Foundry agents.', due: true, link: { label: 'How to move it', href: MIGRATE } },
      { id: 'assistants', label: <code>beta.assistants</code>, title: 'This one is already past its date', text: 'Microsoft set 26 August 2026 as the end of the Azure OpenAI Assistants API. Move to the new Foundry agents now.', due: true, link: { label: 'How to move it', href: MIGRATE } },
      { id: 'new', label: <><code>create_version()</code>, conversations and responses</>, title: 'You’re on the new agents', text: 'Nothing to do for this date.' },
      { id: 'flow', label: 'A prompt flow', title: 'Different date: 20 April 2027', text: 'Microsoft’s advice is to move to the Agent Framework.', due: true, link: { label: 'How to move it', href: FLOW_MIGRATE } },
    ]} />,
    detail: {
      title: 'What changes in your code',
      body: (
        <div>
          <table className="aa-table">
            <thead><tr><th scope="col">Before</th><th scope="col">After</th></tr></thead>
            <tbody>
              <tr><td><code>create_agent()</code></td><td><code>create_version()</code></td></tr>
              <tr><td>Threads</td><td>Conversations</td></tr>
              <tr><td>Runs</td><td>Responses</td></tr>
            </tbody>
          </table>
          <p className="aa-note">Old threads and runs don’t move across. Your code does, and Microsoft has a tool that converts much of it. <a href={MIGRATE}>Read Microsoft’s steps</a>. Checked on 30 December 2026.</p>
        </div>
      ),
    },
    questions: [
      { q: 'What about connected agents and deep research?', a: 'Neither tool exists in the new service. Microsoft suggests the A2A tool for connected agents, and its Deep Research model with web search.' },
      { q: 'We built with prompt flow. Does this apply?', a: 'Prompt flow has its own date, 20 April 2027. Microsoft’s advice is to move to the Agent Framework.' },
    ],
    closing: { title: 'Move it before March, not during it', action: { label: 'See Microsoft’s steps', href: MIGRATE } },
  },
};
