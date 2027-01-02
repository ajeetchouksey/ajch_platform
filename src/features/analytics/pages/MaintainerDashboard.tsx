import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { PageMessage, SiteShell } from '@/features/site/SiteShell';
import { useAuth, useIsOwner } from '@/lib/auth';
import { loadPlatformStats, type PlatformStats } from '@/lib/content-loader';
import { useMeta } from '@/lib/useMeta';

/** Live counts, refreshed every 30 minutes. The figures in stats.json are older and only stand in for them. */
interface LiveStats {
  email_count?: number;
  gh_count?: number;
  users_today?: number | null;
  users_28d?: number | null;
  page_views?: { total: number; avg_engagement_secs: number; date_from: string; by_path: Record<string, number> };
  synced_at?: string;
}

const GIST = import.meta.env.VITE_STATS_GIST_ID as string | undefined;

async function loadLive(): Promise<LiveStats | null> {
  if (!GIST) return null;
  try {
    const res = await fetch(`https://gist.githubusercontent.com/ajeetchouksey/${GIST}/raw/aarya-stats.json`, { cache: 'no-store' });
    return res.ok ? await res.json() as LiveStats : null;
  } catch {
    return null;
  }
}

const number = (n: number | null | undefined) => (typeof n === 'number' ? n.toLocaleString('en-GB') : 'Not available');
const time = (secs: number | null | undefined) => (secs ? `${Math.floor(secs / 60)} min ${secs % 60} s` : 'Not available');

function Figures({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <section className="ab-topic">
      <div><h2>{title}</h2></div>
      <dl className="ab-facts ab-figures">{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </section>
  );
}

/** Visitor and content figures, for Ajeet. Nothing here is secret; the page is only kept out of the way. */
export default function MaintainerDashboard() {
  useMeta({ title: 'Site figures', noindex: true });
  const { isLoading } = useAuth();
  const isOwner = useIsOwner();
  const [data, setData] = useState<{ stats: PlatformStats; live: LiveStats | null } | 'failed' | null>(null);

  useEffect(() => {
    if (!isOwner) return;
    Promise.all([loadPlatformStats(), loadLive()]).then(([stats, live]) => setData({ stats, live })).catch(() => setData('failed'));
  }, [isOwner]);

  if (!isLoading && !isOwner) return <Navigate to="/profile" replace />;
  if (!data || data === 'failed') {
    return <SiteShell section="/maintainer"><PageMessage>{data ? 'The figures didn’t load. Check your connection and reload the page.' : 'Loading the figures…'}</PageMessage></SiteShell>;
  }

  const { stats: { platform, pageViews, audience }, live } = data;
  const views = live?.page_views;
  const pages = Object.entries(views?.by_path ?? pageViews?.byPath ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 15);
  const updated = live?.synced_at ?? pageViews?.synced_at;
  return (
    <SiteShell section="/maintainer">
      <div className="aa-wrap ab-head ab-head-plain">
        <h1>Site figures</h1>
        <p className="aa-lead">Page views since {views?.date_from ?? pageViews?.dateFrom ?? 'the start'}, with your own included. Without cookies, a returning person counts as a new one.{updated && ` Updated ${updated.slice(0, 16).replace('T', ' ')} UTC.`}</p>
      </div>
      <div className="aa-wrap ab-topics">
        <Figures title="Visitors" items={[
          ['Visitors today', number(live?.users_today ?? audience?.users_today)],
          ['Visitors in 28 days', number(live?.users_28d ?? audience?.users_28d)],
          ['Page views', number(views?.total ?? pageViews?.total)],
          ['Average time on a page', time(views?.avg_engagement_secs ?? pageViews?.avgEngagementDurationSecs)],
        ]} />
        <Figures title="Subscribers" items={[['By email', number(live?.email_count)], ['By GitHub', number(live?.gh_count)]]} />
        {pages.length > 0 && (
          <section className="ab-topic">
            <div><h2>Most opened pages</h2></div>
            <div className="ab-table" tabIndex={0} role="group" aria-label="Most opened pages">
              <table>
                <thead><tr><th scope="col">Page</th><th scope="col">Views</th></tr></thead>
                <tbody>{pages.map(([path, n]) => <tr key={path}><td><Link to={path}>{path}</Link></td><td>{number(n)}</td></tr>)}</tbody>
              </table>
            </div>
          </section>
        )}
        <Figures title="Content" items={[
          ['Articles', number(platform.blog_posts)], ['Exams', number(platform.exams)], ['Practice questions', number(platform.questions)],
          ['Study notes', number(platform.notes)], ['Case studies', number(platform.scenarios)], ['Tools', number(platform.tools)], ['Agents', number(platform.agents)],
        ]} />
      </div>
    </SiteShell>
  );
}
