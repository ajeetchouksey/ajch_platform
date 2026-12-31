import { useEffect, useState } from 'react';
import {
  AgentRun, Chooser, Closing, Family, Faq, FlowLinks, Hero, Page, PriceList, Quiz, QuoteTile, Section, Strip, Tile, Tiles,
  type ChooserOption,
} from '@aaryaai/brand/ui';
import { trackEvent } from '@/lib/analytics';
import { loadExamRegistry } from '@/lib/content-loader';
import { readSkillUpResume } from '@/lib/skillup-resume';
import { FLOWS, LABS, SAMPLE_QUESTION } from './content';
import { MostVisited } from './MostVisited';
import { LandingFooter, LandingHeader } from './shell';

const NEEDS: ChooserOption[] = [
  { id: 'usecases', vertical: 'usecases', label: 'See a design I can copy', kicker: 'Use case, 10 steps', title: 'An insurance claims agent, step by step', text: 'It gathers the evidence and stops where a person has to decide.', flow: FLOWS.claims, action: { label: 'Open the design', href: '/usecases/insurance-claims-triage' } },
  { id: 'articles', vertical: 'articles', label: 'Set up Foundry right first time', kicker: 'Article, 8 minutes', title: 'Microsoft Foundry has two boundaries. Most teams only use one.', text: 'What each boundary protects, and when to split them.', art: 'microsoft-foundry-two-boundary-model', action: { label: 'Read it now', href: '/blog/microsoft-foundry-two-boundary-model' } },
  { id: 'labs', vertical: 'labs', label: 'Get my pilot approved', kicker: 'Lab, 1 h 25 min, free', title: 'Build the approval gate for an AI pilot', text: 'Write the people list, the checklist and the rules for going live.', art: 'labs', action: { label: 'Start the lab', href: LABS[0].href } },
  { id: 'exams', vertical: 'exams', label: 'Pass an AI exam', kicker: 'Free, with a sign-in', title: 'Practise for exams from Microsoft, GitHub and Anthropic', text: 'Short lessons, practice questions and a plan for your week.', art: 'exams', action: { label: 'Choose your exam', href: '/start/exams' } },
  { id: 'roleprep', vertical: 'roleprep', label: 'Prepare for an AI interview', kicker: 'Role Prep', title: 'One question, answered at three levels', text: 'See what a strong answer sounds like for Tech, Tech Lead and Leadership.', art: 'articles', action: { label: 'Try a question', href: 'https://roleprep.aaryaai.dev' } },
];

/** The exam this browser is part-way through, if any. */
function useResume() {
  const [resume, setResume] = useState<{ id: string; name: string } | null>(null);
  useEffect(() => {
    const found = readSkillUpResume();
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

export function HomeLanding() {
  const resume = useResume();
  return (
    <Page>
      <LandingHeader />
      <main id="main" tabIndex={-1}>
        <Hero title="Get your AI agent past the demo" lead="Real designs, guided labs and practice exams for engineers building AI on Azure."
          actions={[{ label: 'Choose where to start', href: '#start' }, { label: 'Look inside first', href: '#inside' }]}
          note="Free. Articles, designs and labs need no account.">
          <AgentRun title="Claims agent" label="Simulated, made-up claim"
            steps={['Read the accident report', 'Checked the policy covers it', 'Looked for signs of fraud', 'Prepared a recommendation']}
            decision={{
              title: 'Your call: pay this €1,840 claim?',
              text: 'The photos match the report. The repair quote is 20% above similar claims.',
              options: [
                { label: 'Approve', title: 'Approved by you', text: 'The payment goes out with your name and the evidence on record. The agent could never have sent it alone.' },
                { label: 'Ask for a second quote', title: 'Sent back for a second quote', text: 'The claim waits, and your reason is kept with it. The agent asks the customer and comes back to you.' },
              ],
              next: { label: 'See the full design', href: '/usecases/insurance-claims-triage' },
            }}
            onDecide={(choice) => trackEvent('landing_agent_decision', { choice })} />
        </Hero>
        {resume && <Strip lead="Welcome back" href={`/skillup/${resume.id}`}>Carry on with {resume.name}</Strip>}
        <Strip tone="date" lead="31 March" href="/start/foundry">Older Microsoft Foundry agents stop working on this day. Check yours in one step.</Strip>
        <Section id="start" title="What do you need to do?">
          <Chooser label="What do you need to do?" options={NEEDS} onChoose={(need) => trackEvent('landing_need', { need })} />
        </Section>
        <Section id="inside" title="Look inside before you decide">
          <Tiles>
            <QuoteTile vertical="articles" quote="Your retry loop is not a fallback strategy." source="Read the article, 7 minutes" href="/blog/the-degradation-ladder" />
            <Tile span={7} vertical="usecases" title="Gold marks the step a person approves">
              <FlowLinks items={[
                { title: 'Anti-money laundering', flow: FLOWS.aml, href: '/usecases/aml-parallel-hitl' },
                { title: 'Claims intake', flow: FLOWS.claims, href: '/usecases/insurance-claims-triage' },
                { title: 'Incident write-ups', flow: FLOWS.postmortem, href: '/usecases/incident-postmortem-synthesis' },
              ]} />
            </Tile>
            <Tile span={5} vertical="labs" title="Labs show the price first"><PriceList items={LABS} /></Tile>
            <Tile span={7} vertical="exams">
              <Quiz title="Try a practice question" {...SAMPLE_QUESTION} onAnswer={(right) => trackEvent('landing_quiz', { right: right ? 1 : 0 })} />
            </Tile>
          </Tiles>
        </Section>
        <MostVisited />
        <Section title="Fair questions">
          <Faq items={[
            { q: 'Is it really free?', a: 'Yes. Three labs use your own Azure account. The price is on each one, and none costs more than 50 cents if you clean up.' },
            { q: 'Do I need an account?', a: 'Only for the practice exams, so your progress is kept. Everything else opens straight away.' },
            { q: 'Who writes this?', a: 'Ajeet Chouksey, a cloud and DevOps architect in Frankfurt.' },
            { q: 'What if something is out of date?', a: 'Articles show the date they were written. Three labs use Microsoft services that retire in spring 2027, and each one says so above.' },
          ]} />
        </Section>
        <Section title="Not an engineer?">
          <Family items={[
            { vertical: 'compass', name: 'Compass', text: 'AI for professionals who don’t code', href: 'https://compass.aaryaai.dev' },
            { vertical: 'spark', name: 'Spark', text: 'AI for ages 8 to 16', href: 'https://spark.aaryaai.dev' },
            { vertical: 'deutsch', name: 'Deutsch SkillUp', text: 'German from A1', href: 'https://hallo.aaryaai.dev' },
          ]} />
        </Section>
        <Closing title="Start with the thing you need this week" action={{ label: 'Choose where to start', href: '#start' }} />
      </main>
      <LandingFooter />
    </Page>
  );
}
