import { useEffect, type ReactNode } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { Header, Page, type Vertical } from '@aaryaai/brand/ui';
import { LandingFooter, RouterLinks } from '@/features/landing/shell';
import './site.css';

const SECTIONS = [
  { label: 'Articles', list: '/blog', start: '/start/articles' },
  { label: 'Use cases', list: '/usecases', start: '/start/usecases' },
  { label: 'Labs', list: '/hol-labs', start: '/start/labs' },
  { label: 'Exams', list: '/skillup', start: '/start/exams' },
  { label: 'Tools', list: '/tools', start: '/tools' },
  { label: 'Search', list: '/search', start: '/search' },
];

interface Props {
  /** The list page of the section this page belongs to, for example "/hol-labs". */
  section: string;
  /** Colours of the whole page. Indigo ("hub") leads; only the articles still use their own. */
  vertical?: Vertical;
  children: ReactNode;
}

/** The frame of every content page: the same header, footer and colours as the landing pages. */
export function SiteShell({ section, vertical = 'hub', children }: Props) {
  const { pathname, hash } = useLocation();
  const how = useNavigationType();
  // A new page starts at the top. Back and forward keep the position the browser remembers.
  useEffect(() => { if (how === 'PUSH' && !hash) window.scrollTo(0, 0); }, [pathname, hash, how]);
  const links = SECTIONS.map((s) => ({ label: s.label, href: s.list === section ? s.list : s.start }));
  return (
    <RouterLinks>
      <Page vertical={vertical}>
        <Header links={links} current={section} />
        <main id="main" tabIndex={-1}>{children}</main>
        <LandingFooter />
      </Page>
    </RouterLinks>
  );
}

/** No <h1> here: the page's own text, already in the HTML, stays until the app has drawn the real one. */
export function PageMessage({ children }: { children: ReactNode }) {
  return <div className="aa-wrap ab-message" role="status">{children}</div>;
}
