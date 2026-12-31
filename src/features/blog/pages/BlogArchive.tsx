import { Link } from 'react-router-dom';
import { groupByYear, minutes, splitArticles } from '@/lib/articles';
import { useMeta } from '@/lib/useMeta';
import { BlogMessage, BlogShell } from '../BlogShell';
import { useArticles } from '../useArticles';

export default function BlogArchive() {
  const { manifest, failed } = useArticles();
  useMeta({ title: 'Earlier articles, 2016 to 2020', description: 'Earlier articles on Azure, DevOps, infrastructure as code and containers, kept at their original addresses.' });
  if (!manifest) return <BlogShell><BlogMessage>{failed ? 'The articles didn’t load. Check your connection and reload the page.' : 'Loading the articles…'}</BlogMessage></BlogShell>;
  const { archive } = splitArticles(manifest.posts);
  return (
    <BlogShell>
      <div className="aa-wrap ab-head ab-head-plain">
        <p className="ab-crumb"><Link to="/blog">Articles</Link></p>
        <h1>Earlier articles</h1>
        <p className="aa-lead">{archive.length} articles on Azure, DevOps and containers. Products and steps have changed since, so check the current documentation before you follow one.</p>
      </div>
      <div className="aa-wrap ab-years">
        {groupByYear(archive).map(({ year, posts }) => (
          <section key={year} className="ab-topic" aria-labelledby={`y${year}`}>
            <h2 id={`y${year}`}>{year}</h2>
            <ul className="ab-old">
              {posts.map((p) => <li key={p.slug}><Link to={`/blog/${p.slug}`}>{p.title}</Link><span>{minutes(p.readingTime)}</span></li>)}
            </ul>
          </section>
        ))}
      </div>
    </BlogShell>
  );
}
