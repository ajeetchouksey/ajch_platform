import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { LandingPage } from '@aaryaai/brand/ui';
import { PAGES } from './content';
import { HomeLanding } from './HomeLanding';
import { LANDING_META, landingPath } from './paths';
import { LandingFooter, LandingHeader, RouterLinks } from './shell';

/** Every landing page. Renders without the site layout, so each page has one job and its own colour. */
export default function Landing() {
  const { pathname, hash } = useLocation();
  const path = landingPath(pathname) ?? '/';

  useEffect(() => {
    const { title, description } = LANDING_META[path];
    document.title = title;
    document.head.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [path]);

  // New page: start at the top, or at the part the link names.
  useEffect(() => {
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [path, hash]);

  if (path === '/') return <RouterLinks><HomeLanding /></RouterLinks>;
  const page = PAGES[path];
  return (
    <RouterLinks>
      <LandingPage key={path} page={page} header={<LandingHeader section={page.section} current={path} />} footer={<LandingFooter />} />
    </RouterLinks>
  );
}
