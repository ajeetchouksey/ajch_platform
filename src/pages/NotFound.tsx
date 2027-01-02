import { Link } from 'react-router-dom';
import { SiteShell } from '@/features/site/SiteShell';
import { useMeta } from '@/lib/useMeta';

export default function NotFound() {
  useMeta({ title: 'Page not found', noindex: true });
  return (
    <SiteShell section="">
      <div className="aa-wrap ab-message">
        <h1>There’s no page here</h1>
        <p>It may have moved, or the address has a typing mistake.</p>
        <p className="ab-links"><Link to="/search">Search the site</Link><Link to="/home">See all sections</Link></p>
      </div>
    </SiteShell>
  );
}
