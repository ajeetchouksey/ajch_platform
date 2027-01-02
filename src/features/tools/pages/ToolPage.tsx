import { lazy, Suspense, type ReactElement } from 'react';
import { Link, useParams } from 'react-router-dom';
import groups from '@/data/tools.json';
import { PageMessage, SiteShell } from '@/features/site/SiteShell';
import { useMeta } from '@/lib/useMeta';
import '../tools.css';

const SystemPromptBuilder = lazy(() => import('./SystemPromptBuilder'));
const PromptLibrary = lazy(() => import('./PromptLibrary'));
const PromptTester = lazy(() => import('./PromptTester'));
const TokenCounter = lazy(() => import('./TokenCounter'));
const ContextVisualizer = lazy(() => import('./ContextVisualizer'));
const RagChunkVisualizer = lazy(() => import('./RagChunkVisualizer'));
const ToolSchemaBuilder = lazy(() => import('./ToolSchemaBuilder'));
const McpScaffold = lazy(() => import('./McpScaffold'));
const ModelCostCalc = lazy(() => import('./ModelCostCalc'));

const BODIES: Record<string, ReactElement> = {
  'system-prompt-builder': <SystemPromptBuilder />,
  'prompt-library': <PromptLibrary />,
  'prompt-tester': <PromptTester />,
  'token-counter': <TokenCounter />,
  'context-visualizer': <ContextVisualizer />,
  'rag-chunk-visualizer': <RagChunkVisualizer />,
  'tool-schema-builder': <ToolSchemaBuilder />,
  'mcp-scaffold': <McpScaffold />,
  'model-cost-calc': <ModelCostCalc />,
};

/** The frame of every tool: name, what it does, and the tool itself. Names and descriptions come from src/data/tools.json. */
export default function ToolPage() {
  const { id = '' } = useParams<{ id: string }>();
  const tool = groups.flatMap((g) => g.tools).find((t) => t.id === id);
  const body = tool && BODIES[id];
  useMeta({ title: tool?.title ?? 'Tools for building AI agents', description: tool?.description });
  return (
    <SiteShell section="/tools">
      {body ? (
        <>
          <div className="aa-wrap ab-head ab-head-plain ab-tool-head">
            <p className="ab-crumb" data-vertical="hub"><Link to="/tools">Tools</Link></p>
            <h1>{tool.title}</h1>
            <p className="aa-lead">{tool.description}</p>
          </div>
          <div key={id} className="aa-wrap ab-tool">
            <Suspense fallback={<p role="status">Loading the tool…</p>}>{body}</Suspense>
          </div>
        </>
      ) : <PageMessage>There’s no tool at this address. <Link to="/tools">See all tools</Link></PageMessage>}
    </SiteShell>
  );
}
