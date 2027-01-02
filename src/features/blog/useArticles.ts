import { useEffect, useState } from 'react';
import { loadBlogManifest } from '@/lib/content-loader';
import type { ArticleTexts } from '@/lib/article-search';
import type { BlogManifest } from '@/types/content';

// Kept after the first load, so going back to a list draws it at once and the browser can restore the scroll position.
let loaded: BlogManifest | null = null;

export function useArticles(): { manifest: BlogManifest | null; failed: boolean } {
  const [manifest, setManifest] = useState(loaded);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (loaded) return;
    loadBlogManifest().then((m) => { loaded = m; setManifest(m); }).catch(() => setFailed(true));
  }, []);
  return { manifest, failed };
}

let texts: Promise<ArticleTexts> | null = null;

/** Full text for search, fetched only when someone searches. Without it, search still covers titles, answers and tags. */
export function useArticleTexts(wanted: boolean): ArticleTexts {
  const [value, setValue] = useState<ArticleTexts>({});
  useEffect(() => {
    if (!wanted) return;
    texts ??= fetch(`${import.meta.env.BASE_URL}blog-search.json`).then((r) => r.json() as Promise<ArticleTexts>);
    texts.then(setValue).catch(() => { texts = null; });
  }, [wanted]);
  return value;
}
