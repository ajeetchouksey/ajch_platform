import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

let count = 0;

/** Brand colours for diagrams, in the reader's light or dark setting. Same values as ui.css and verticals.css in @aaryaai/brand. */
function withTheme(chart: string, dark: boolean): string {
  const c = dark
    ? { bg: '#161a2c', node: '#521d36', ink: '#f2f4fb', line: '#f7a4c6', soft: '#212740', label: '#161a2c' }
    : { bg: '#f3f5fa', node: '#ffffff', ink: '#11152f', line: '#9f005f', soft: '#fee7f0', label: '#f3f5fa' };
  const init = {
    theme: 'base',
    themeVariables: {
      darkMode: dark, background: c.bg, fontFamily: 'Instrument Sans, system-ui, sans-serif', fontSize: '16px',
      primaryColor: c.node, primaryTextColor: c.ink, primaryBorderColor: c.line, lineColor: c.line, textColor: c.ink, titleColor: c.ink,
      secondaryColor: c.soft, secondaryTextColor: c.ink, tertiaryColor: c.soft, tertiaryTextColor: c.ink, tertiaryBorderColor: c.line,
      clusterBkg: c.soft, clusterBorder: c.line, edgeLabelBackground: c.label, noteBkgColor: c.soft, noteTextColor: c.ink, noteBorderColor: c.line,
    },
    flowchart: { curve: 'basis', padding: 16 },
  };
  return `%%{init: ${JSON.stringify(init)}}%%\n${chart.trim()}`;
}

function useDark() {
  const [dark, setDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
  useEffect(() => {
    const q = window.matchMedia('(prefers-color-scheme: dark)');
    const on = () => setDark(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return dark;
}

/** A diagram at a readable size: it scrolls sideways when it is wider than the text, and opens on its own page-sized view. */
export default function ArticleDiagram({ chart }: { chart: string }) {
  const dark = useDark();
  const [drawn, setDrawn] = useState<{ svg: string; width: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const measure = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let stale = false;
    mermaid.initialize({ startOnLoad: false });
    // mermaid cleans the SVG it returns (securityLevel "strict" is its default).
    // Boxes are sized from the drawn text, so the typeface has to be there first.
    Promise.resolve(document.fonts?.load('16px "Instrument Sans"')).catch(() => {})
      .then(() => (stale ? null : mermaid.render(`ab-diagram-${count++}`, withTheme(chart, dark), measure.current!)))
      .then((result) => {
        if (stale || !result) return;
        const { svg } = result;
        const width = Number(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+)/.exec(svg)?.[1] ?? 700);
        setDrawn({ svg, width });
        setFailed(false);
      })
      .catch(() => { if (!stale) setFailed(true); });
    return () => { stale = true; };
  }, [chart, dark]);

  if (failed) return <pre className="ab-code"><code>{chart}</code></pre>;
  return (
    <figure className="ab-diagram">
      <div ref={measure} className="ab-measure" aria-hidden="true" />
      {!drawn ? <p className="ab-wait">Drawing the diagram…</p> : (
        <>
          <div className="ab-diagram-view" tabIndex={0} role="group" aria-label="Diagram" style={{ '--w': `${drawn.width}px`, '--min': `${Math.round(drawn.width * 0.8)}px` } as React.CSSProperties} dangerouslySetInnerHTML={{ __html: drawn.svg }} />
          <button type="button" className="ab-quiet" onClick={() => dialog.current?.showModal()}>Open larger</button>
          <dialog ref={dialog} className="ab-dialog" aria-label="Diagram" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
            <form method="dialog"><button className="ab-quiet">Close</button></form>
            <div className="ab-dialog-view" style={{ '--w': `${Math.round(drawn.width * 1.3)}px` } as React.CSSProperties} dangerouslySetInnerHTML={{ __html: drawn.svg }} />
          </dialog>
        </>
      )}
    </figure>
  );
}
