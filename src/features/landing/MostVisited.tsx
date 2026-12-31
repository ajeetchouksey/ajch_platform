import { useEffect, useState } from 'react';
import { Rows, Section, Tile, Tiles } from '@aaryaai/brand/ui';
import { loadBlogManifest, loadExamRegistry, loadPlatformStats } from '@/lib/content-loader';
import { MIN_TOTAL_VIEWS, monthYear, mostVisited, type VisitedPage } from '@/lib/most-visited';

interface Activity { total: number; since: string; exams: VisitedPage[]; articles: VisitedPage[] }

const list = (pages: VisitedPage[]) => (
  <div style={{ marginTop: 16 }}>
    <Rows items={pages.map((p) => ({ title: p.title, text: `${p.views.toLocaleString('en-GB')} views`, href: p.href }))} />
  </div>
);

/**
 * What people open most, from the site's own page counts (refreshed every 30 minutes).
 * Page views, not visitors: without cookies, a returning person looks like a new one.
 * Renders nothing until the numbers are in, and nothing if they can't be loaded.
 */
export function MostVisited() {
  const [activity, setActivity] = useState<Activity | null>(null);
  useEffect(() => {
    Promise.all([loadPlatformStats(), loadExamRegistry(), loadBlogManifest()])
      .then(([stats, registry, blog]) => {
        const seen = stats.pageViews;
        if (!seen?.total || seen.total < MIN_TOTAL_VIEWS) return;
        const exams = mostVisited(seen.byPath, 'skillup', new Map(registry.exams.map((e) => [e.id, e.title])));
        const articles = mostVisited(seen.byPath, 'blog', new Map(blog.posts.filter((p) => !p.draft).map((p) => [p.slug, p.title])));
        if (exams.length && articles.length) setActivity({ total: seen.total, since: monthYear(seen.dateFrom), exams, articles });
      })
      .catch(() => {});
  }, []);

  if (!activity) return null;
  return (
    <Section id="most-visited" title="What people open most" lead={`${activity.total.toLocaleString('en-GB')} page views since ${activity.since}.`}>
      <Tiles>
        <Tile span={6} vertical="articles" title="Articles">{list(activity.articles)}</Tile>
        <Tile span={6} vertical="exams" title="Exam practice">{list(activity.exams)}</Tile>
      </Tiles>
    </Section>
  );
}
