import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Footer, Header, LinkProvider } from '@aaryaai/brand/ui';

const LINKS = [
  { label: 'Articles', href: '/start/articles' },
  { label: 'Use cases', href: '/start/usecases' },
  { label: 'Labs', href: '/start/labs' },
  { label: 'Exams', href: '/start/exams' },
  { label: 'Tools', href: '/tools' },
  { label: 'Search', href: '/search' },
];

const FOOTER_LINKS = [
  { label: 'All sections', href: '/home' },
  { label: 'Subscribe', href: '/subscribe' },
  { label: 'Contribute', href: '/contribute' },
  { label: 'GitHub', href: 'https://github.com/ajeetchouksey/ajch_platform' },
];

export function LandingHeader({ section, current }: { section?: string; current?: string }) {
  return <Header links={LINKS} section={section} current={current} />;
}

export function LandingFooter() {
  return <Footer links={FOOTER_LINKS}>Written by Ajeet Chouksey and shared in the open. Corrections are welcome.</Footer>;
}

/** In-site links on landing pages go through React Router. */
export function RouterLinks({ children }: { children: ReactNode }) {
  return <LinkProvider component={Link}>{children}</LinkProvider>;
}

