import { useEffect, type ReactNode } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { Header, Page } from '@aaryaai/brand/ui';
import { LandingFooter, RouterLinks } from '@/features/landing/shell';
import './blog.css';

const LINKS = [
  { label: 'Articles', href: '/blog' },
  { label: 'Use cases', href: '/start/usecases' },
  { label: 'Labs', href: '/start/labs' },
  { label: 'Exams', href: '/start/exams' },
  { label: 'Tools', href: '/tools' },
];

/** The frame of every blog page: the same header, footer and colours as the landing pages. */
export function BlogShell({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  const how = useNavigationType();
  // A new page starts at the top. Back and forward keep the position the browser remembers.
  useEffect(() => { if (how === 'PUSH' && !hash) window.scrollTo(0, 0); }, [pathname, hash, how]);
  return (
    <RouterLinks>
      <Page vertical="articles">
        <Header links={LINKS} current="/blog" />
        <main id="main" tabIndex={-1}>{children}</main>
        <LandingFooter />
      </Page>
    </RouterLinks>
  );
}

/** No <h1> here: the page's own text, already in the HTML, stays until the app has drawn the real one. */
export function BlogMessage({ children }: { children: ReactNode }) {
  return <div className="aa-wrap ab-message" role="status">{children}</div>;
}
