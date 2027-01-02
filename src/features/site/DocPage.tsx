import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { Vertical } from '@aaryaai/brand/ui';

export interface DocSection { id: string; title: string; body: ReactNode }

interface Props {
  vertical: Vertical;
  art: ReactNode;
  section: { label: string; href: string };
  /** Shown after the section name, for example the industry. */
  topic: string;
  title: string;
  meta: ReactNode;
  /** The panel at the top: what this page is about, before any detail. */
  summary: { title: string; body: ReactNode };
  contentsLabel: string;
  sections: DocSection[];
  children?: ReactNode;
}

function Contents({ sections, active }: { sections: DocSection[]; active?: string }) {
  return (
    <ul>
      {sections.map((s) => <li key={s.id}><a href={`#${s.id}`} aria-current={s.id === active ? 'location' : undefined}>{s.title}</a></li>)}
    </ul>
  );
}

function useActive(sections: DocSection[]) {
  const [active, setActive] = useState<string>();
  const ids = sections.map((s) => s.id).join(' ');
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setActive(ids.split(' ').findLast((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 140));
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, [ids]);
  return active;
}

/** One lab or one use case: title and facts, a summary, then the sections with their contents beside them. */
export function DocPage({ vertical, art, section, topic, title, meta, summary, contentsLabel, sections, children }: Props) {
  const active = useActive(sections);
  const { hash } = useLocation();
  // The text arrives after the page opens, so the browser can't jump to a link's section by itself.
  useEffect(() => { if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView(); }, [hash]);
  return (
    <>
      <header className="aa-wrap ab-title">
        <div>
          <p className="ab-crumb" data-vertical={vertical}><Link to={section.href}>{section.label}</Link><span>{topic}</span></p>
          <h1>{title}</h1>
          <div className="ab-meta">{meta}</div>
        </div>
        <div data-vertical={vertical}>{art}</div>
      </header>
      <div className="aa-wrap ab-article" data-toc>
        <nav className="ab-toc" aria-label={contentsLabel}><b>{contentsLabel}</b><Contents sections={sections} active={active} /></nav>
        <div>
          <section className="ab-answer" aria-label={summary.title}><h2>{summary.title}</h2>{summary.body}</section>
          <details className="ab-toc-small"><summary>{contentsLabel}</summary><Contents sections={sections} /></details>
          <div className="ab-text">
            {sections.map((s) => <section key={s.id} aria-labelledby={s.id}><h2 id={s.id}>{s.title}</h2>{s.body}</section>)}
          </div>
          {children}
        </div>
      </div>
    </>
  );
}
